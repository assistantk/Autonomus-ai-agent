from pydantic import BaseModel, Field, HttpUrl, model_validator

from app.schemas.tasks import RunSyncResponse


class CreateTaskRequest(BaseModel):
    prompt: str = Field(min_length=1)
    workflow: str | None = Field(
        default=None,
        description="Tool id: knowledge, news, marketplace, electronics, fashion, travel, entertainment, reviews",
    )
    start_url: HttpUrl | None = Field(
        default=None,
        description="Optional override for debugging; omit when using workflow.",
    )
    max_steps: int | None = Field(default=None, ge=1, le=50)

    @model_validator(mode="after")
    def workflow_or_start_url(self) -> "CreateTaskRequest":
        if not self.workflow and self.start_url is None:
            msg = "Provide workflow (recommended) or start_url for legacy/debug runs."
            raise ValueError(msg)
        return self


class CreateTaskResponse(BaseModel):
    task_id: str
    status: str = "queued"
    workflow: str | None = None
    start_url: str | None = None


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str
    created_at: str
    result: RunSyncResponse | None = None
    error: str | None = None
