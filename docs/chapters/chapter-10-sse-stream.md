# Chapter 10 — SSE Stream

| Field | Value |
|-------|--------|
| **Video slot** | 40 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/10-sse-stream` |
| **Demo checkpoint** | `curl -N` shows live events during a task |

## Overview

Chapter 10 streams agent progress to the UI (and `curl`) via **Server-Sent Events**:

| Event | When |
|-------|------|
| `status` | `queued`, `running`, `completed`, `failed` |
| `thought` | After each LLM `act` step |
| `action` | Structured `AgentAction` JSON |
| `screenshot` | After `observe`, `execute`, or `terminal` |
| `result` | Final `RunSyncResponse` payload |
| `error` | Step or run failure message |

Architecture: **`TaskEventBus`** per task → LangGraph **`astream`** publishes → **`GET /tasks/{id}/stream`**.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/tasks/event_bus.py` | Create |
| 2 | `services/agent/app/streaming/sse.py` | Create |
| 3 | `services/agent/app/tasks/store.py` | Register bus on `create()` |
| 4 | `services/agent/app/runner/langgraph_runner.py` | `astream` + publish |
| 5 | `services/agent/app/api/routes/tasks.py` | `GET /tasks/{id}/stream` |
| 6 | `docs/chapters/chapter-10-sse-stream.md` | Create (this file) |

---

## Demo checkpoint

Terminal A — start stream (replace `TASK_ID` after POST):

```bash
curl -N "http://localhost:8000/tasks/TASK_ID/stream"
```

Terminal B — create task:

```bash
curl -s -X POST http://localhost:8000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Confirm you are on the Python Wikipedia article, then done",
    "start_url": "https://en.wikipedia.org/wiki/Python",
    "max_steps": 5
  }'
```

You should see `status` → `thought` / `action` → `screenshot` → … → `result` → `status: completed`.

Late subscribers receive buffered events from the in-memory bus (until the run finishes).

## Next chapter

**Chapter 11 — Marketing landing page** at `apps/web/app/page.tsx`.
