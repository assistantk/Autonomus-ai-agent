import asyncio
import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime

from app.schemas.tasks import RunSyncResponse


@dataclass
class TaskEntry:
    task_id: str
    status: str = "queued"
    created_at: str = field(default_factory=lambda: datetime.now(tz=UTC).isoformat())
    result: RunSyncResponse | None = None
    error: str | None = None


class TaskStore:
    """In-memory async task store (Chapter 6; SQLite in Chapter 13)."""

    def __init__(self) -> None:
        self._tasks: dict[str, TaskEntry] = {}
        self._lock = asyncio.Lock()

    def create(self) -> TaskEntry:
        task_id = str(uuid.uuid4())
        entry = TaskEntry(task_id=task_id)
        self._tasks[task_id] = entry
        return entry

    def get(self, task_id: str) -> TaskEntry | None:
        return self._tasks.get(task_id)

    async def run_locked(self, work) -> None:
        """One browser task at a time for MVP."""
        async with self._lock:
            await work()

    def update(self, task_id: str, **kwargs) -> None:
        entry = self._tasks.get(task_id)
        if not entry:
            return
        for key, value in kwargs.items():
            setattr(entry, key, value)


task_store = TaskStore()
