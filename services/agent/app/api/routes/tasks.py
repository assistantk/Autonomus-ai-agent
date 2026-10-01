from fastapi import APIRouter, BackgroundTasks, HTTPException, Request

from app.config import settings
from app.runner.langgraph_runner import run_langgraph_task
from app.runner.simple_loop import run_simple_loop
from app.schemas.async_task import CreateTaskRequest, CreateTaskResponse, TaskStatusResponse
from app.schemas.tasks import RunSyncRequest, RunSyncResponse
from app.security.allowlist import assert_url_allowed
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
    start_url = str(body.start_url)
    assert_url_allowed(start_url, settings.allowlist_path)
    entry = task_store.create()
    manager = request.app.state.browser_manager

    async def _work() -> None:
        task_store.update(entry.task_id, status="running")
        try:
            result = await run_langgraph_task(
                manager,
                body.prompt,
                start_url,
                max_steps=body.max_steps,
                task_id=entry.task_id,
            )
            task_store.update(entry.task_id, status="completed", result=result)
        except Exception as exc:  # noqa: BLE001
            task_store.update(entry.task_id, status="failed", error=str(exc))

    async def _locked_work() -> None:
        await task_store.run_locked(_work)

    background_tasks.add_task(_locked_work)
    return CreateTaskResponse(task_id=entry.task_id)


@router.get("/{task_id}", response_model=TaskStatusResponse)
async def get_task(task_id: str) -> TaskStatusResponse:
    entry = task_store.get(task_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return TaskStatusResponse(
        task_id=entry.task_id,
        status=entry.status,
        created_at=entry.created_at,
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
