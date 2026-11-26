from pydantic import BaseModel, Field


class RuntimeSettingsResponse(BaseModel):
    agent_max_steps: int
    headless: bool
    env_defaults: bool = Field(
        description="True when runtime values still match the process environment.",
    )
    api_keys_in_env: bool = Field(
        default=True,
        description="LLM and observability keys are configured via env only.",
    )
    has_groq_api_key: bool = Field(
        default=False,
        description="True when GROQ_API_KEY is configured and available.",
    )


class UpdateRuntimeSettingsRequest(BaseModel):
    agent_max_steps: int | None = Field(default=None, ge=1, le=50)
    headless: bool | None = None
