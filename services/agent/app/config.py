from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

from app.paths import DEFAULT_ALLOWLIST_PATH, REPO_ROOT


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=(
            str(REPO_ROOT / ".env"),
            str(Path(".env")),
        ),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Autonomous Web Agent API"
    debug: bool = False
    host: str = "0.0.0.0"
    port: int = 8000

    headless: bool = True
    navigation_timeout_ms: int = 30_000
    allowlist_path: str = str(DEFAULT_ALLOWLIST_PATH)
    max_snapshot_refs: int = 80
    snapshot_output_dir: str = "data/snapshots"

    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    agent_max_steps: int = 25

    langsmith_tracing: bool = False
    langsmith_api_key: str = ""
    langsmith_project: str = "autonomous-web-agent"


settings = Settings()


def _bootstrap_observability() -> None:
    from app.observability.langsmith import apply_langsmith_env

    apply_langsmith_env()


_bootstrap_observability()
