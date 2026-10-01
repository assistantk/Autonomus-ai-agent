# Chapter 6 — LangGraph Agent

| Field | Value |
|-------|--------|
| **Video slot** | 75 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/06-langgraph` |
| **Demo checkpoint** | `POST /tasks` → poll until `completed` with `status: done` |

## Overview

Chapter 6 replaces the hand-written `for` loop with a **LangGraph** state machine:

`plan` → `observe` → `act` → (`execute` → `evaluate` → `observe`)* → `complete`

New API:

- **`POST /tasks`** — returns `task_id` (202 Accepted), runs graph in background.
- **`GET /tasks/{task_id}`** — poll status and final `RunSyncResponse` in `result`.

Chapter 5 **`POST /tasks/run-sync`** remains for comparison and simpler demos.

## Prerequisites

- Chapters 4–5 working with Groq (`GROQ_MODEL=openai/gpt-oss-20b`).
- `pip install -e .` after adding `langgraph` dependency.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/pyproject.toml` | Add `langgraph` |
| 2 | `services/agent/app/agent/state.py` | Create |
| 3 | `services/agent/app/agent/nodes.py` | Create |
| 4 | `services/agent/app/agent/graph.py` | Create |
| 5 | `services/agent/app/runner/langgraph_runner.py` | Create |
| 6 | `services/agent/app/tasks/store.py` | Create |
| 7 | `services/agent/app/schemas/async_task.py` | Create |
| 8 | `services/agent/app/api/routes/tasks.py` | Modify — POST/GET tasks |
| 9 | `docs/chapters/chapter-06-langgraph.md` | Create (this file) |

---

## Graph nodes (recording script)

| Node | Role |
|------|------|
| **plan** | LLM writes short bullet plan from user goal |
| **observe** | Playwright snapshot → `snapshot_text` |
| **act** | Structured `AgentAction` (uses plan + goal) |
| **execute** | Run action on page, append `StepRecord` |
| **terminal** | Record `done` / `need_human` without execute |
| **evaluate** | Stop on error, terminal status, or max steps |
| **complete** | Finalize status |

Playwright **page** is passed via `RunnableConfig(configurable={"page": page})`, not serialized in state.

---

## Demo checkpoint (on camera)

```bash
# Create task
TASK=$(curl -s -X POST http://localhost:8000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Go to the Python programming language article on Wikipedia",
    "start_url": "https://en.wikipedia.org/wiki/Python",
    "max_steps": 7
  }' | python3 -c "import sys,json; print(json.load(sys.stdin)['task_id'])")

# Poll until completed
curl -s "http://localhost:8000/tasks/$TASK" | python3 -m json.tool
```

Show `status: completed` and `result.status: done`.

## Next chapter

**Chapter 7 — Allowlist hardening** (expand YAML + block off-site navigation).
