import os
from contextlib import suppress
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

from app.paths import DEFAULT_ALLOWLIST_PATH, REPO_ROOT


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=(
            str(REPO_ROOT / ".env"),
            str(REPO_ROOT / "services" / "agent" / ".env"),
            str(Path(".env")),
        ),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Autonomous Web Agent API"
    debug: bool = False
    host: str = "0.0.0.0"
    port: int = 8000
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    headless: bool = True
    navigation_timeout_ms: int = 30_000
    allowlist_path: str = str(DEFAULT_ALLOWLIST_PATH)
    max_snapshot_refs: int = 45
    llm_max_snapshot_chars: int = 6_000
    snapshot_output_dir: str = "/tmp/snapshots" if os.environ.get("VERCEL") else "data/snapshots"
    database_path: str = "/tmp/agent_tasks.db" if os.environ.get("VERCEL") else "data/agent_tasks.db"

    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    agent_max_steps: int = 10
    agent_plan_with_llm: bool = False
    llm_structured_retries: int = 2
    workflow_knowledge_max_steps: int = 8
    sse_screenshot_min_interval_s: float = 1.5

    langsmith_tracing: bool = False
    langsmith_api_key: str = ""
    langsmith_project: str = "autonomous-web-agent"


settings = Settings()


def get_groq_api_key() -> str:
    """Return the active Groq API key, checking settings, env, and .env files."""
    if settings.groq_api_key and settings.groq_api_key.strip():
        return settings.groq_api_key.strip()
    key = os.environ.get("GROQ_API_KEY")
    if key and key.strip():
        return key.strip()
    for env_path in (
        REPO_ROOT / "services" / "agent" / ".env",
        REPO_ROOT / ".env",
        Path(".env"),
    ):
        if env_path.is_file():
            with suppress(OSError, ValueError):
                from dotenv import dotenv_values

                vals = dotenv_values(env_path)
                val = vals.get("GROQ_API_KEY")
                if val and str(val).strip():
                    return str(val).strip()
    return ""


def _bootstrap_observability() -> None:
    from app.observability.langsmith import apply_langsmith_env

    apply_langsmith_env()


_bootstrap_observability()
