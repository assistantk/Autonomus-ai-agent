from langchain_core.messages import HumanMessage, SystemMessage
from langchain_core.runnables import RunnableConfig
from playwright.async_api import Page

from app.browser.executor import execute_action
from app.config import settings
from app.llm.client import _chat_model, propose_next_action
from app.observe.page_snapshot import build_page_snapshot
from app.schemas.action import ActionType, AgentAction
from app.schemas.tasks import StepRecord
from app.agent.state import AgentState


def _page_from_config(config: RunnableConfig) -> Page:
    configurable = config.get("configurable") or {}
    page = configurable.get("page")
    if page is None:
        msg = "Playwright page missing from graph config"
        raise RuntimeError(msg)
    return page


async def plan_node(state: AgentState) -> dict:
    """Break the user goal into a short text plan."""
    llm = _chat_model()
    plan_messages = [
        SystemMessage(
            content="Write a 2-4 bullet plan to accomplish the web task. Plain text only, no tools.",
        ),
        HumanMessage(content=f"Goal:\n{state['prompt']}\nStart URL: {state['start_url']}"),
    ]
    try:
        response = await llm.ainvoke(plan_messages)
        content = response.content if isinstance(response.content, str) else str(response.content)
    except Exception:  # noqa: BLE001 — Groq may reject spurious tool calls on some models
        content = (
            f"- Open the start page and read the main content.\n"
            f"- Follow links that match the goal: {state['prompt'][:200]}.\n"
            f"- Extract recommendation links when the goal is satisfied."
        )
    return {
        "plan": content,
        "step_count": 0,
        "steps": [],
        "status": "running",
        "message": None,
        "last_error": None,
    }


async def observe_node(state: AgentState, config: RunnableConfig) -> dict:
    page = _page_from_config(config)
    snapshot = await build_page_snapshot(page, settings.max_snapshot_refs)
    return {
        "snapshot_text": snapshot["snapshot_text"],
        "current_title": snapshot["title"],
        "current_url": snapshot["final_url"],
    }


def _click_streak(steps: list, ref: int) -> int:
    streak = 0
    for record in reversed(steps):
        action = record.proposed_action
        if action.action_type == ActionType.CLICK and action.ref == ref:
            streak += 1
        else:
            break
    return streak


async def act_node(state: AgentState) -> dict:
    goal = state["prompt"]
    if state.get("plan"):
        goal = f"Plan:\n{state['plan']}\n\nGoal:\n{goal}"
    steps = list(state.get("steps") or [])
    stuck_note = ""
    if steps:
        last = steps[-1]
        if last.proposed_action.action_type == ActionType.CLICK and last.proposed_action.ref is not None:
            ref = last.proposed_action.ref
            if _click_streak(steps, ref) >= 2:
                stuck_note = (
                    f"\n\nSystem: You already clicked ref {ref} multiple times without progress. "
                    "Use scroll, a different ref, navigate with a full https URL from an href, or done."
                )
    proposed = await propose_next_action(goal, state["snapshot_text"] + stuck_note)
    if (
        proposed.action_type == ActionType.CLICK
        and proposed.ref is not None
        and _click_streak(steps, proposed.ref) >= 2
    ):
        proposed = AgentAction(
            thought="Repeating the same click did not help; scrolling to reveal more content.",
            action_type=ActionType.SCROLL,
        )
    return {"proposed_action": proposed.model_dump(mode="json")}


async def execute_node(state: AgentState, config: RunnableConfig) -> dict:
    page = _page_from_config(config)
    action = AgentAction.model_validate(state["proposed_action"])
    step_index = state.get("step_count", 0) + 1
    execution: dict | None = None
    execution_error: str | None = None
    snapshot = await build_page_snapshot(page, settings.max_snapshot_refs)

    try:
        execution = await execute_action(page, action)
        snapshot = await build_page_snapshot(page, settings.max_snapshot_refs)
    except (ValueError, Exception) as exc:  # noqa: BLE001
        execution_error = str(exc)

    record = StepRecord(
        step=step_index,
        proposed_action=action,
        execution=execution,
        execution_error=execution_error,
        page_title=snapshot["title"],
        page_url=snapshot["final_url"],
    )
    steps = list(state.get("steps") or [])
    steps.append(record)

    update: dict = {
        "steps": steps,
        "step_count": step_index,
        "current_title": snapshot["title"],
        "current_url": snapshot["final_url"],
        "snapshot_text": snapshot["snapshot_text"],
        "last_error": execution_error,
    }
    if execution_error:
        update["status"] = "error"
        update["message"] = execution_error
    return update


async def record_terminal_node(state: AgentState) -> dict:
    """Record done / need_human without browser execution."""
    action = AgentAction.model_validate(state["proposed_action"])
    step_index = state.get("step_count", 0) + 1
    record = StepRecord(
        step=step_index,
        proposed_action=action,
        execution=None,
        execution_error=None,
        page_title=state.get("current_title") or "",
        page_url=state.get("current_url") or state["start_url"],
    )
    steps = list(state.get("steps") or [])
    steps.append(record)
    if action.action_type == ActionType.DONE:
        return {
            "steps": steps,
            "step_count": step_index,
            "status": "done",
            "message": action.thought,
        }
    return {
        "steps": steps,
        "step_count": step_index,
        "status": "need_human",
        "message": action.reason or action.thought,
    }


async def evaluate_node(state: AgentState) -> dict:
    """Decide whether to continue looping."""
    if state.get("status") in ("error", "done", "need_human"):
        return {}
    if state.get("step_count", 0) >= state.get("max_steps", settings.agent_max_steps):
        return {
            "status": "max_steps_reached",
            "message": f"Stopped after {state['step_count']} steps.",
        }
    return {}


async def extract_node(state: AgentState) -> dict:
    """Build RecommendationItem list when the run succeeded or hit step limit."""
    status = state.get("status")
    if status not in ("done", "max_steps_reached"):
        return {"items": [], "sources_used": []}

    from urllib.parse import urlparse

    from app.llm.extract import extract_recommendations
    from app.schemas.recommendation import RecommendationItem

    try:
        extraction = await extract_recommendations(
            state["prompt"],
            state.get("snapshot_text") or "",
            page_url=state.get("current_url") or state["start_url"],
            plan=state.get("plan"),
        )
        return {
            "items": [item.model_dump(mode="json") for item in extraction.items],
            "sources_used": extraction.sources_used,
        }
    except Exception:  # noqa: BLE001
        page_url = state.get("current_url") or state["start_url"]
        host = urlparse(page_url).hostname
        fallback = RecommendationItem(
            title=state.get("current_title") or "Result",
            url=page_url,
            summary=state.get("message"),
            source_site=host,
        )
        return {
            "items": [fallback.model_dump(mode="json")],
            "sources_used": [host] if host else [],
        }


async def complete_node(state: AgentState) -> dict:
    """Normalize terminal status."""
    status = state.get("status") or "max_steps_reached"
    if status == "running":
        status = "max_steps_reached"
    return {"status": status}
