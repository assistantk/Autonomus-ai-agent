from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings

app = FastAPI(title=settings.app_name, debug=settings.debug)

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


@app.get("/health")
async def health() -> dict[str, str]:
    """Liveness check for the agent API (Chapter 1 demo checkpoint)."""
    return {"status": "ok"}


@app.get("/")
async def root() -> dict[str, str]:
    """Service identification."""
    return {"service": settings.app_name, "docs": "/docs"}
