from langchain_core.runnables import RunnableConfig

from app.agent.graph import build_agent_graph
from app.agent.state import AgentState
from app.browser.manager import BrowserManager
from app.browser.wikipedia_helpers import bootstrap_wikipedia
from app.config import settings
from app.observe.page_snapshot import build_page_snapshot
from app.runner.results import build_run_response
from app.schemas.action import AgentAction
from app.schemas.tasks import RunSyncResponse
from app.tasks.event_bus import TaskEventBus


async def run_langgraph_task(
    browser_manager: BrowserManager,
    prompt: str,
    start_url: str,
    max_steps: int | None = None,
    task_id: str | None = None,
    event_bus: TaskEventBus | None = None,
) -> RunSyncResponse:
    """Run compiled LangGraph inside one Playwright tab."""
    limit = max_steps if max_steps is not None else settings.agent_max_steps
    graph = build_agent_graph()

    initial: AgentState = {
        "prompt": prompt,
        "start_url": start_url,
        "max_steps": limit,
        "step_count": 0,
        "steps": [],
        "status": "running",
        "plan": "",
        "snapshot_text": "",
        "current_url": start_url,
        "current_title": "",
        "message": None,
        "last_error": None,
        "proposed_action": None,
        "items": [],
        "sources_used": [],
    }

    metadata: dict[str, str] = {}
    if task_id:
        metadata["task_id"] = task_id

    final_state: AgentState = initial

    async def _publish_screenshot(page) -> None:
        if event_bus is None:
            return
        snapshot = await build_page_snapshot(page, settings.max_snapshot_refs)
        await event_bus.publish(
            "screenshot",
            {
                "mime": snapshot["screenshot_mime"],
                "base64": snapshot["screenshot_base64"],
                "url": snapshot["final_url"],
                "title": snapshot["title"],
            },
        )

    async def _handle_node_update(node_name: str, update: dict, page) -> None:
        if event_bus is None or not update:
            return
        if node_name == "act" and update.get("proposed_action"):
            action = AgentAction.model_validate(update["proposed_action"])
            await event_bus.publish("thought", {"text": action.thought})
            await event_bus.publish(
                "action",
                {"action": action.model_dump(mode="json")},
            )
        if node_name in ("observe", "execute", "terminal"):
            await _publish_screenshot(page)
        if node_name == "execute" and update.get("last_error"):
            await event_bus.publish("error", {"message": update["last_error"]})

    async with browser_manager.open_page(start_url) as page:
        await bootstrap_wikipedia(page)
        config = RunnableConfig(
            configurable={"page": page},
            run_name="autonomous-web-agent",
            metadata=metadata,
        )
        async for chunk in graph.astream(initial, config, stream_mode="updates"):
            if not isinstance(chunk, dict):
                continue
            for node_name, update in chunk.items():
                # LangGraph may emit `None` when a node returns no state patch (e.g. evaluate).
                if not isinstance(update, dict):
                    continue
                final_state = {**final_state, **update}
                await _handle_node_update(node_name, update, page)

    return build_run_response(
        status=final_state.get("status") or "max_steps_reached",
        prompt=prompt,
        start_url=start_url,
        final_url=final_state.get("current_url") or start_url,
        final_title=final_state.get("current_title") or "",
        steps=final_state.get("steps") or [],
        message=final_state.get("message"),
        items_raw=final_state.get("items"),
        sources_used=final_state.get("sources_used"),
    )
