from pydantic_settings import BaseSettings, SettingsConfigDict

from app.paths import DEFAULT_ALLOWLIST_PATH


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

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
    groq_model: str = "llama-3.3-70b-versatile"


settings = Settings()
