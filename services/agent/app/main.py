from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import debug, tasks, workflows
from app.api.routes import settings as settings_routes
from app.browser.manager import BrowserManager
from app.config import settings
from app.db.session import init_database
from app.observability.langsmith import tracing_status

browser_manager = BrowserManager()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Start Playwright on startup; release browser on shutdown."""
    init_database()
    app.state.browser_manager = browser_manager
    await browser_manager.start()
    yield
    await browser_manager.stop()


app = FastAPI(title=settings.app_name, debug=settings.debug, lifespan=lifespan)

_cors_origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
_allow_all = "*" in _cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if _allow_all else _cors_origins,
    allow_origin_regex=None if _allow_all else r"^https:\/\/.*\.vercel\.app$",
    allow_credentials=not _allow_all,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(debug.router)
app.include_router(workflows.router)
app.include_router(tasks.router)
app.include_router(settings_routes.router)

# Also mount under /api prefix for Vercel multi-service routing compatibility
api_router = APIRouter(prefix="/api")
api_router.include_router(debug.router)
api_router.include_router(workflows.router)
api_router.include_router(tasks.router)
api_router.include_router(settings_routes.router)


@app.get("/health")
@api_router.get("/health")
async def health() -> dict[str, str | bool | dict[str, str | bool]]:
    """Liveness check for the agent API."""
    from app.config import get_groq_api_key

    trace = tracing_status()
    return {
        "status": "ok",
        "browser": "up" if browser_manager.is_running else "down",
        "groq_configured": bool(get_groq_api_key()),
        "langsmith": trace,
    }


@app.get("/")
@api_router.get("/")
async def root() -> dict[str, str]:
    """Service identification."""
    return {"service": settings.app_name, "docs": "/docs"}


app.include_router(api_router)
