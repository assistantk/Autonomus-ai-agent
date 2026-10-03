from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from fastapi.responses import StreamingResponse

from app.config import settings
from app.runner.langgraph_runner import run_langgraph_task
from app.workflows.registry import resolve_workflow_run
from app.runner.simple_loop import run_simple_loop
from app.schemas.async_task import (
    CreateTaskRequest,
    CreateTaskResponse,
    TaskListResponse,
    TaskStatusResponse,
    TaskSummary,
)
from app.schemas.tasks import RunSyncRequest, RunSyncResponse
from app.security.allowlist import assert_url_allowed
from app.streaming.sse import sse_stream
from app.tasks.run_control import run_control
from app.tasks.store import task_store

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("", response_model=CreateTaskResponse, status_code=202)
async def create_task(
    body: CreateTaskRequest,
    request: Request,
    background_tasks: BackgroundTasks,
) -> CreateTaskResponse:
    """
    Queue LangGraph agent run (Chapter 6). Poll GET /tasks/{task_id} for result.
    """
    workflow_id = body.workflow
    if workflow_id:
        try:
            start_url, agent_prompt = resolve_workflow_run(workflow_id, body.prompt)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
    else:
        start_url = str(body.start_url)
        agent_prompt = body.prompt

    assert_url_allowed(start_url, settings.allowlist_path)
    entry = task_store.create(
        prompt=body.prompt,
        workflow=workflow_id,
        start_url=start_url,
    )
    bus = task_store.event_bus(entry.task_id)
    manager = request.app.state.browser_manager
    if bus is not None:
        await bus.publish("status", {"status": "queued", "task_id": entry.task_id})

    async def _work() -> None:
        if run_control.is_cancelled(entry.task_id):
            task_store.update(entry.task_id, status="cancelled", error="Search stopped.")
            if bus is not None:
                await bus.publish("status", {"status": "cancelled", "task_id": entry.task_id})
            return
        task_store.update(entry.task_id, status="running")
        if bus is not None:
            await bus.publish("status", {"status": "running", "task_id": entry.task_id})
        try:
            result = await run_langgraph_task(
                manager,
                agent_prompt,
                start_url,
                workflow_id=workflow_id,
                task_id=entry.task_id,
                event_bus=bus,
            )
            if result.status == "cancelled":
                task_store.update(entry.task_id, status="cancelled", result=result, error=None)
                if bus is not None:
                    await bus.publish(
                        "result",
                        {"result": result.model_dump(mode="json")},
                    )
                    await bus.publish("status", {"status": "cancelled", "task_id": entry.task_id})
            else:
                task_store.update(entry.task_id, status="completed", result=result)
                if bus is not None:
                    await bus.publish(
                        "result",
                        {"result": result.model_dump(mode="json")},
                    )
                    await bus.publish("status", {"status": "completed", "task_id": entry.task_id})
        except Exception as exc:  # noqa: BLE001
            task_store.update(entry.task_id, status="failed", error=str(exc))
            if bus is not None:
                await bus.publish("error", {"message": str(exc)})
                await bus.publish("status", {"status": "failed", "task_id": entry.task_id})
        finally:
            run_control.clear(entry.task_id)
            if bus is not None:
                await bus.close()

    async def _locked_work() -> None:
        await task_store.run_locked(_work)

    background_tasks.add_task(_locked_work)
    return CreateTaskResponse(
        task_id=entry.task_id,
        workflow=workflow_id,
        start_url=start_url,
    )


@router.get("", response_model=TaskListResponse)
async def list_tasks(limit: int = 50) -> TaskListResponse:
    """List recent tasks newest first (Chapter 13 — SQLite)."""
    capped = min(max(limit, 1), 100)
    entries = task_store.list_recent(limit=capped)
    summaries: list[TaskSummary] = []
    for entry in entries:
        link_count = 0
        if entry.result and entry.result.items:
            link_count = len(entry.result.items)
        summaries.append(
            TaskSummary(
                task_id=entry.task_id,
                status=entry.status,
                created_at=entry.created_at,
                workflow=entry.workflow,
                prompt=entry.prompt,
                start_url=entry.start_url,
                link_count=link_count,
                error=entry.error,
            ),
        )
    return TaskListResponse(tasks=summaries)


@router.post("/{task_id}/cancel", status_code=202)
async def cancel_task(task_id: str) -> dict[str, str]:
    """Request cooperative stop for a queued or running task."""
    entry = task_store.get(task_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Task not found")
    if entry.status in ("completed", "failed", "cancelled"):
        raise HTTPException(status_code=409, detail=f"Task already {entry.status}")
    run_control.request_cancel(task_id)
    bus = task_store.event_bus(task_id)
    if entry.status == "queued":
        task_store.update(task_id, status="cancelled", error="Search stopped.")
        if bus is not None:
            await bus.publish("status", {"status": "cancelled", "task_id": task_id})
            await bus.close()
    elif bus is not None:
        await bus.publish("status", {"status": "cancelling", "task_id": task_id})
    return {"task_id": task_id, "status": "cancelling"}


@router.get("/{task_id}/stream")
async def stream_task(task_id: str, request: Request) -> StreamingResponse:
    """
    Server-Sent Events for a task (Chapter 10).

    Event types: status, thought, action, screenshot, result, error.
    """
    entry = task_store.get(task_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Task not found")
    bus = task_store.event_bus(task_id)
    if bus is None:
        raise HTTPException(status_code=404, detail="Task event stream not found")

    async def event_generator():
        async for block in sse_stream(bus.iter_events()):
            if await request.is_disconnected():
                break
            yield block

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/{task_id}", response_model=TaskStatusResponse)
async def get_task(task_id: str) -> TaskStatusResponse:
    entry = task_store.get(task_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return TaskStatusResponse(
        task_id=entry.task_id,
        status=entry.status,
        created_at=entry.created_at,
        workflow=entry.workflow,
        prompt=entry.prompt,
        start_url=entry.start_url,
        result=entry.result,
        error=entry.error,
    )


@router.post("/run-sync", response_model=RunSyncResponse)
async def tasks_run_sync(body: RunSyncRequest, request: Request) -> RunSyncResponse:
    """
    Simple loop without LangGraph (Chapter 5). Blocks until finished.
    """
    start_url = str(body.start_url)
    assert_url_allowed(start_url, settings.allowlist_path)
    manager = request.app.state.browser_manager

    try:
        return await run_simple_loop(
            manager,
            body.prompt,
            start_url,
            max_steps=body.max_steps,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=str(exc)) from exc
