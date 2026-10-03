# Chapter 14 — Artifacts + HITL

| Field | Value |
|-------|--------|
| **Video slot** | 30 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/14-artifacts-hitl` |
| **Demo checkpoint** | Export links as JSON/CSV/Markdown; rehearsed pause → Resume after `need_human` |

## Overview

Chapter 14 adds **downloadable artifacts** and a minimal **human-in-the-loop (HITL)** path:

| Feature | Behavior |
|---------|----------|
| **Export** | `GET /tasks/{id}/export?format=json\|csv\|markdown` — recommendation items only |
| **Pause** | When the agent returns `need_human`, task status becomes **`paused`** and SSE emits `status: paused` |
| **Resume** | `POST /tasks/{id}/resume` continues from the last page URL (new browser session) |

Resume does not keep the same Playwright tab open (MVP). The user completes CAPTCHA/login in their own browser if needed, then **Resume** reopens the saved URL and continues the agent loop.

## Prerequisites

- Chapter 13 merged (`GET /tasks`, `/history`, SQLite).
- Branch: `git checkout main && git pull && git checkout -b chapter/14-artifacts-hitl`

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/artifacts/export.py` | Create — JSON, CSV, Markdown serializers |
| 2 | `services/agent/app/api/routes/tasks.py` | `GET .../export`, `POST .../resume`; pause on `need_human` |
| 3 | `services/agent/app/tasks/store.py` | `ensure_event_bus()` for resume SSE |
| 4 | `apps/web/lib/agent-api.ts` | `exportTaskUrl`, `resumeTask` |
| 5 | `apps/web/components/app/ExportResults.tsx` | Download buttons |
| 6 | `apps/web/hooks/useAgentRun.ts` | `paused` phase, `resumeRun` |
| 7 | `apps/web/components/app/AgentDashboard.tsx` | Export + Resume UI |
| 8 | `docs/chapters/chapter-14-artifacts-hitl.md` | Create (this file) |

---

## Demo checkpoint

1. Run a task that completes with links → **Download JSON / CSV / Markdown**.
2. (Optional) Force `need_human` via debug or a site with login → status **Paused** → **Continue search** → run completes or pauses again.

API:

```bash
curl -s "http://localhost:8000/tasks/TASK_ID/export?format=markdown" -o results.md
curl -X POST http://localhost:8000/tasks/TASK_ID/resume
```

## Next chapter

**Chapter 15 — Core domain demos** — rehearse five PRD core prompts (`docs/test-prompts.md`).
