from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import debug, settings as settings_routes, tasks, workflows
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

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(debug.router)
app.include_router(workflows.router)
app.include_router(tasks.router)
app.include_router(settings_routes.router)


@app.get("/health")
async def health() -> dict[str, str | bool | dict[str, str | bool]]:
    """Liveness check for the agent API."""
    trace = tracing_status()
    return {
        "status": "ok",
        "browser": "up" if browser_manager.is_running else "down",
        "langsmith": trace,
    }


@app.get("/")
async def root() -> dict[str, str]:
    """Service identification."""
    return {"service": settings.app_name, "docs": "/docs"}
