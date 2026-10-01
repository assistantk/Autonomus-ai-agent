# Chapter 4 — Action Schema and LLM

| Field | Value |
|-------|--------|
| **Video slot** | 45 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/04-action-schema-and-llm` |
| **Demo checkpoint** | `POST /debug/one-step` returns structured `proposed_action` |

## Overview

Chapter 4 connects **observation** (Chapter 3) to **decision**:

- Define **`AgentAction`** — typed actions the agent may take.
- Call **Groq** via LangChain **`with_structured_output(AgentAction)`**.
- Expose **`POST /debug/one-step`**: load page → snapshot → LLM → optional single execution.

This is one turn of the future Thought → Action → Observation loop without LangGraph yet.

## Prerequisites

- `GROQ_API_KEY` in `services/agent/.env` (copy from `.env.example`).
- Chapter 3 merged on `main`.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/pyproject.toml` | Modify — LangChain + langchain-groq |
| 2 | `services/agent/app/config.py` | Modify — `groq_api_key`, `groq_model` |
| 3 | `services/agent/app/schemas/action.py` | Create — `ActionType`, `AgentAction` |
| 4 | `services/agent/app/llm/client.py` | Create — Groq + structured output |
| 5 | `services/agent/app/llm/__init__.py` | Create |
| 6 | `services/agent/app/schemas/one_step.py` | Create — request/response |
| 7 | `services/agent/app/browser/executor.py` | Create — run one action on page |
| 8 | `services/agent/app/api/routes/debug.py` | Modify — `POST /debug/one-step` |
| 9 | `services/agent/README.md` | Modify — env + curl |
| 10 | `docs/chapters/chapter-04-action-schema-and-llm.md` | Create (this file) |

---

## File reference (recording script)

### 1. `services/agent/app/schemas/action.py`

**Purpose:** Contract between LLM and Playwright executor.

**`ActionType` values:** `navigate`, `click`, `type`, `scroll`, `wait`, `extract`, `done`, `need_human`.

**`AgentAction` fields:**

| Field | Use |
|-------|-----|
| `thought` | Chain-of-thought for UI/logs |
| `action_type` | Which executor branch runs |
| `ref` | Snapshot ref for click/type |
| `text` | Characters to type |
| `url` | Target for navigate (allowlist checked at execution) |
| `reason` | Optional log string |

---

### 2. `services/agent/app/llm/client.py`

**Purpose:** Groq chat model and planner.

- **`get_structured_action_model()`** — `ChatGroq` + `with_structured_output(AgentAction)`.
- **`propose_next_action(prompt, snapshot_text)`** — async invoke with system rules (no checkout, use refs).

**Env:** `GROQ_API_KEY`, optional `GROQ_MODEL` (default `llama-3.3-70b-versatile`).

**On camera:** Show LangSmith-free local run; mention Chapter 9 tracing later.

---

### 3. `services/agent/app/browser/executor.py`

**Purpose:** Apply **one** `AgentAction` on the current tab.

| action_type | Behavior |
|-------------|----------|
| `navigate` | `page.goto` after allowlist check |
| `click` | Resolve DOM node by same ref index as snapshot JS |
| `type` | `fill` on ref element |
| `scroll` | `window.scrollBy` |
| `wait` | 1s sleep |
| `extract` / `done` / `need_human` | No-op browser; status only |

---

### 4. `services/agent/app/schemas/one_step.py`

**`OneStepRequest`:** `prompt`, `url`, `execute` (default `false`).

**`OneStepResponse`:** snapshot summary + `proposed_action` + optional `execution` / `execution_error`.

---

### 5. `POST /debug/one-step`

**Flow:**

1. Allowlist `url`.
2. Open tab, `build_page_snapshot`.
3. `propose_next_action`.
4. If `execute=true`, `execute_action` then refresh snapshot for response fields.
5. Return JSON (no screenshot base64 — keeps payload small for LLM demo).

---

## Demo checkpoint (on camera)

1. Set key:
   ```bash
   cp ../../.env.example .env   # from services/agent if needed
   # edit .env → GROQ_API_KEY=gsk_...
   ```
2. Run API, then:
   ```bash
   curl -s -X POST http://localhost:8000/debug/one-step \
     -H "Content-Type: application/json" \
     -d '{
       "prompt": "Search for Python on Wikipedia",
       "url": "https://en.wikipedia.org/wiki/Python",
       "execute": false
     }' | python3 -m json.tool
   ```
3. Expect `proposed_action` with sensible `thought` and `action_type` (`click`/`type`/`navigate`).
4. Optional: `"execute": true` for a ref-based click (rehearse off-camera first).

## Suggested commits

1. `feat(agent): add AgentAction schema and Groq structured client`
2. `feat(agent): add action executor and POST /debug/one-step`
3. `docs: add chapter 04 build guide`

## Next chapter

**Chapter 5 — Simple loop:** `POST /tasks/run-sync` multi-step without LangGraph.
