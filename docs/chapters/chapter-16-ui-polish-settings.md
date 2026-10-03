# Chapter 16 — UI polish + settings

| Field | Value |
|-------|--------|
| **Video slot** | 35 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/16-ui-polish-settings` |
| **Demo checkpoint** | Thumbnail-ready landing + `/app` with **Run settings** (max steps, show browser) |

## Overview

| Feature | Behavior |
|---------|----------|
| **Runtime settings API** | `GET/PATCH /settings` — `agent_max_steps` (1–50), `headless` |
| **Browser restart** | Toggling headless relaunches Chromium when no run is active |
| **Dashboard** | Sidebar **Run settings** panel; progress label/bar uses Framer Motion |
| **Landing** | Updated CTA copy; app page gradient polish |
| **Secrets** | Groq / LangSmith keys remain env-only |

Runtime values seed from `AGENT_MAX_STEPS` and `HEADLESS` at process start; UI overrides live in memory until restart.

## Prerequisites

- Chapter 15 merged on `main` (montage docs).
- Branch: `git checkout main && git checkout -b chapter/16-ui-polish-settings`

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/runtime_settings.py` | Create — in-process store |
| 2 | `services/agent/app/schemas/runtime_settings.py` | Create — API models |
| 3 | `services/agent/app/api/routes/settings.py` | Create — GET/PATCH |
| 4 | `services/agent/app/browser/manager.py` | `restart()`, use runtime headless |
| 5 | `services/agent/app/runner/langgraph_runner.py` | Step limit from runtime store |
| 6 | `services/agent/app/main.py` | Register settings router |
| 7 | `apps/web/lib/agent-api.ts` | `fetchRuntimeSettings`, `updateRuntimeSettings` |
| 8 | `apps/web/hooks/useRuntimeSettings.ts` | Create |
| 9 | `apps/web/components/app/RuntimeSettingsPanel.tsx` | Create |
| 10 | `apps/web/components/app/RunProgress.tsx` | Framer Motion progress |
| 11 | `apps/web/components/app/AgentDashboard.tsx` | Settings in sidebar |
| 12 | `apps/web/app/page.tsx` | Landing CTA polish |
| 13 | `docs/chapters/chapter-16-ui-polish-settings.md` | Create (this file) |

## Demo checkpoint

1. Open `/` — hero + CTA frame for thumbnail.
2. Open `/app` — set **Max steps** to 25, enable **Show browser window**.
3. Run a short knowledge search — preview visible, progress animates smoothly.

```bash
curl -s http://localhost:8000/settings | jq
curl -s -X PATCH http://localhost:8000/settings \
  -H 'Content-Type: application/json' \
  -d '{"agent_max_steps":25,"headless":false}' | jq
```

## Next chapter

**Chapter 17 — Extended domains montage** — travel, entertainment, reviews quick demos.
