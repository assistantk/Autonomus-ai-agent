from fastapi import APIRouter, Request

from app.config import settings
from app.schemas.debug import NavigateRequest, NavigateResponse
from app.security.allowlist import assert_url_allowed

router = APIRouter(prefix="/debug", tags=["debug"])


@router.post("/navigate", response_model=NavigateResponse)
async def debug_navigate(body: NavigateRequest, request: Request) -> NavigateResponse:
    """
    Smoke-test endpoint: allowlisted navigation + page metadata (Chapter 2).
    """
    url = str(body.url)
    assert_url_allowed(url, settings.allowlist_path)
    manager = request.app.state.browser_manager
    result = await manager.navigate_and_extract(url)
    return NavigateResponse(**result)
