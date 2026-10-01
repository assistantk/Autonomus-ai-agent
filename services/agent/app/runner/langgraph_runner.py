from langchain_core.runnables import RunnableConfig

from app.agent.graph import build_agent_graph
from app.agent.state import AgentState
from app.browser.manager import BrowserManager
from app.config import settings
from app.runner.results import build_run_response
from app.schemas.tasks import RunSyncResponse


async def run_langgraph_task(
    browser_manager: BrowserManager,
    prompt: str,
    start_url: str,
    max_steps: int | None = None,
    task_id: str | None = None,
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

    async with browser_manager.open_page(start_url) as page:
        config = RunnableConfig(
            configurable={"page": page},
            run_name="autonomous-web-agent",
            metadata=metadata,
        )
        final_state = await graph.ainvoke(initial, config)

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
