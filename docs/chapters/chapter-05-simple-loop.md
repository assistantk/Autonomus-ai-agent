# Chapter 5 — Simple Loop (pre-LangGraph)

| Field | Value |
|-------|--------|
| **Video slot** | 40 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/05-simple-loop` |
| **Demo checkpoint** | `POST /tasks/run-sync` returns 5–7 steps JSON on Wikipedia |

## Overview

Chapter 5 runs the full **Thought → Action → Observation** cycle in a plain `for` loop (no LangGraph yet):

1. Observe page → snapshot text for the LLM.
2. Propose `AgentAction`.
3. Execute (except terminal types).
4. Repeat until `done`, `need_human`, error, or `AGENT_MAX_STEPS`.

One browser tab stays open for the entire run.

## Prerequisites

- Chapters 2–4 merged; `GROQ_API_KEY` and `GROQ_MODEL` in repo `.env`.
- Rehearse demo with `max_steps: 7` off-camera.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/config.py` | Modify — `agent_max_steps` |
| 2 | `services/agent/app/schemas/tasks.py` | Create |
| 3 | `services/agent/app/runner/simple_loop.py` | Create |
| 4 | `services/agent/app/runner/__init__.py` | Create |
| 5 | `services/agent/app/api/routes/tasks.py` | Create — `POST /tasks/run-sync` |
| 6 | `services/agent/app/main.py` | Modify — include tasks router |
| 7 | `services/agent/README.md` | Modify — run-sync example |
| 8 | `docs/chapters/chapter-05-simple-loop.md` | Create (this file) |

Also on this branch (from earlier fixes): Groq model default `openai/gpt-oss-20b`, root `.env` loading, `scripts/setup.sh`, PEP 668 docs.

---

## File reference (recording script)

### 1. `services/agent/app/config.py`

**`agent_max_steps`:** from env `AGENT_MAX_STEPS` (default `25`). Caps loop length for cost and video safety.

---

### 2. `services/agent/app/schemas/tasks.py`

**`RunSyncRequest`:** `prompt`, `start_url`, optional `max_steps`.

**`StepRecord`:** one loop iteration — proposed action, execution result, page title/URL after step.

**`RunSyncResponse`:** `status` (`done` | `need_human` | `max_steps_reached` | `error`), `steps[]`, `final_url`, `message`.

---

### 3. `services/agent/app/runner/simple_loop.py`

**`run_simple_loop(browser_manager, prompt, start_url, max_steps)`**

| Phase | Behavior |
|-------|----------|
| Open | `open_page(start_url)` |
| Loop | snapshot → `propose_next_action` → execute (unless `done`/`need_human`) |
| Stop | `done`, `need_human`, execution error, or step limit |
| Close | tab closed by context manager |

Same user **prompt** every step; changing page state comes from fresh snapshots.

---

### 4. `services/agent/app/api/routes/tasks.py`

**`POST /tasks/run-sync`** — synchronous blocking run (Chapter 6+ adds async `POST /tasks`).

Allowlist checked on `start_url` only; `navigate` actions still validated in executor.

---

## Demo checkpoint (on camera)

```bash
curl -s -X POST http://localhost:8000/tasks/run-sync \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Go to the Python programming language article on Wikipedia",
    "start_url": "https://en.wikipedia.org/wiki/Python",
    "max_steps": 7
  }' | python3 -m json.tool
```

Show `steps` array length and final `status`. Prefer a rehearsed run that reaches `done` or a clear search flow within 7 steps.

## Suggested commits

1. `fix(agent): groq model default and load root env file`
2. `docs: venv setup script and PEP 668 troubleshooting`
3. `feat(agent): simple sync agent loop and POST /tasks/run-sync`
4. `docs: add chapter 05 build guide`

## Next chapter

**Chapter 6 — LangGraph:** replace loop with state graph and async `POST /tasks`.
