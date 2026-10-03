# Chapter 13 — History + SQLite

| Field | Value |
|-------|--------|
| **Video slot** | 40 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/13-history-sqlite` |
| **Demo checkpoint** | Run a task on `/app`, refresh `/history` — the run appears with status and links |

## Overview

Chapter 13 **persists async tasks** so restarts and the History page still show past runs:

| Layer | Change |
|-------|--------|
| **SQLite** | SQLAlchemy model `TaskRecord` — prompt, workflow, status, result JSON |
| **Task store** | Writes through to DB on create/update; reads from DB when not in memory |
| **API** | `GET /tasks` list (newest first); `GET /tasks/{id}` unchanged (loads from DB); `POST /tasks/{id}/cancel` stops a run |
| **Web** | `/history` — list of runs with expandable detail |

SSE event buses stay **in-memory** (live stream only for active runs). Completed runs are replayed via stored `result`, not SSE.

## Prerequisites

- Chapter 12 merged on `main` (`POST /tasks`, `/app` dashboard).
- Branch: `git checkout main && git pull && git checkout -b chapter/13-history-sqlite`

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/pyproject.toml` | Add `sqlalchemy>=2.0` |
| 2 | `services/agent/app/config.py` | `database_path` (default `data/agent_tasks.db`) |
| 3 | `services/agent/app/db/models.py` | Create — `TaskRecord` ORM |
| 4 | `services/agent/app/db/session.py` | Create — engine + `init_db` |
| 5 | `services/agent/app/db/repository.py` | Create — insert/update/get/list |
| 6 | `services/agent/app/tasks/store.py` | Modify — persist + `list_tasks()` |
| 7 | `services/agent/app/schemas/async_task.py` | `TaskSummary`, `TaskListResponse` |
| 8 | `services/agent/app/api/routes/tasks.py` | Persist metadata on POST; `GET /tasks` |
| 9 | `services/agent/app/main.py` | `init_db()` in lifespan |
| 10 | `apps/web/lib/agent-api.ts` | `fetchTaskList`, `fetchTask` |
| 11 | `apps/web/components/app/TaskHistory.tsx` | Create |
| 12 | `apps/web/app/history/page.tsx` | Wire history UI |
| 13 | `.env.example` | `DATABASE_PATH` optional |
| 14 | `docs/chapters/chapter-13-history-sqlite.md` | Create (this file) |

---

## Environment

```bash
# services/agent — optional override
DATABASE_PATH=data/agent_tasks.db
```

The DB file is gitignored (`*.db`). Create `data/` automatically on first run.

## Demo checkpoint

1. Start agent + web (same as Chapter 12).
2. On `/app`, run any prompt from `docs/test-prompts.md`.
3. Open [http://localhost:3000/history](http://localhost:3000/history) — run listed with status.
4. Expand a row — prompt, links, error (if failed).
5. Restart uvicorn, reload `/history` — runs still present.

API check:

```bash
curl -s http://localhost:8000/tasks | python3 -m json.tool
curl -s http://localhost:8000/tasks/TASK_ID | python3 -m json.tool
```

## Next chapter

**Chapter 14 — Artifacts + HITL** — export JSON/CSV/Markdown, `need_human` pause, `POST /tasks/{id}/resume`.
