from pydantic import BaseModel, Field, HttpUrl

from app.schemas.tasks import RunSyncResponse


class CreateTaskRequest(BaseModel):
    prompt: str = Field(min_length=1)
    start_url: HttpUrl
    max_steps: int | None = Field(default=None, ge=1, le=50)


class CreateTaskResponse(BaseModel):
    task_id: str
    status: str = "queued"


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str
    created_at: str
    result: RunSyncResponse | None = None
    error: str | None = None
