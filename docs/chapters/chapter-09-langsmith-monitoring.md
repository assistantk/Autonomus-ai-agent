# Chapter 9 — LangSmith Monitoring

| Field | Value |
|-------|--------|
| **Video slot** | 30 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/09-langsmith-monitoring` |
| **Demo checkpoint** | One task run appears in LangSmith with graph + LLM spans |

## Overview

Chapter 9 enables **PRD §6** observability with zero custom dashboard:

- Environment-driven **LangSmith** tracing for LangGraph and Groq LLM calls
- `task_id` attached to graph runs as run metadata
- `/health` and `GET /debug/tracing` show whether tracing is active (no API keys in responses)

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `.env` / `.env.example` | `LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT` |
| 2 | `services/agent/app/config.py` | LangSmith settings + bootstrap |
| 3 | `services/agent/app/observability/langsmith.py` | Create |
| 4 | `services/agent/app/runner/langgraph_runner.py` | `RunnableConfig` metadata |
| 5 | `services/agent/app/api/routes/tasks.py` | Pass `task_id` into runner |
| 6 | `services/agent/app/main.py` | LangSmith block on `/health` |
| 7 | `services/agent/app/api/routes/debug.py` | `GET /debug/tracing` |
| 8 | `docs/chapters/chapter-09-langsmith-monitoring.md` | Create (this file) |

---

## Environment

```bash
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=lsv2_pt_...
LANGSMITH_PROJECT=autonomous-web-agent
```

Restart the agent after changing these values.

## Demo checkpoint

1. `curl -s http://localhost:8000/health | jq .langsmith` → `"active": true`
2. Run one rehearsed `POST /tasks` job.
3. Open [LangSmith](https://smith.langchain.com/) → project `autonomous-web-agent` → find run `autonomous-web-agent` filtered by metadata `task_id`.
4. On camera: show trace tree (plan / act / extract nodes, latency) in under 5 minutes.

## Next chapter

**Chapter 10 — SSE stream** (`GET /tasks/{id}/stream`).
