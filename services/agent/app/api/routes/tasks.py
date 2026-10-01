from fastapi import APIRouter, HTTPException, Request

from app.config import settings
from app.runner.simple_loop import run_simple_loop
from app.schemas.tasks import RunSyncRequest, RunSyncResponse
from app.security.allowlist import assert_url_allowed

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("/run-sync", response_model=RunSyncResponse)
async def tasks_run_sync(body: RunSyncRequest, request: Request) -> RunSyncResponse:
    """
    Run the simple agent loop to completion or max_steps (Chapter 5).
    Blocks until finished — use async tasks + SSE in later chapters.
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
