# Chapter 12 — Agent Dashboard `/app`

| Field | Value |
|-------|--------|
| **Video slot** | 55 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/12-agent-dashboard` |
| **Demo checkpoint** | One rehearsed task from `/app` with live SSE + results |

## Overview

Chapter 12 is the **product UI**:

- Prompt form, allowlisted **start URL**, **Suggest start URL** (debug API)
- **Run agent** → `POST /tasks` + **EventSource** on `/tasks/{id}/stream`
- **`AgentTimeline`**, **`ScreenshotPanel`**, **`ResultsList`**
- Result links: `target="_blank"` `rel="noopener noreferrer"`

State: React hook `useAgentRun` (no extra store dependency).

UI: **shadcn/ui** (`Button`, `Card`, `Input`, `Textarea`, `Label`, `Badge`, `Alert`, `ScrollArea`).

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `apps/web/.env.local` | `NEXT_PUBLIC_AGENT_URL=http://localhost:8000` |
| 2 | `apps/web/lib/agent-config.ts` | Base URL |
| 3 | `apps/web/lib/agent-types.ts` | SSE + API types |
| 4 | `apps/web/lib/agent-api.ts` | `createTask`, `suggestStartUrl` |
| 5 | `apps/web/hooks/useAgentRun.ts` | SSE + run state |
| 6 | `apps/web/components/app/AgentTimeline.tsx` | Create |
| 7 | `apps/web/components/app/ScreenshotPanel.tsx` | Create |
| 8 | `apps/web/components/app/ResultsList.tsx` | Create |
| 9 | `apps/web/components/app/AgentDashboard.tsx` | Create |
| 10 | `apps/web/app/app/page.tsx` | Dashboard page |
| 11 | `docs/chapters/chapter-12-agent-dashboard.md` | Create (this file) |

---

## Environment

Next.js only loads env from **`apps/web/`**:

```bash
cp apps/web/.env.local.example apps/web/.env.local
```

Keep the agent API running on the same host/port as `NEXT_PUBLIC_AGENT_URL`.

## Demo checkpoint

1. Agent: `uvicorn app.main:app --reload --port 8000` (from `services/agent`)
2. Web: `npm run dev` in `apps/web`
3. Open [http://localhost:3000/app](http://localhost:3000/app)
4. Use the rehearsed Wikipedia/Python prompt → **Run agent**
5. Show timeline, screenshot updating, recommendation links at the end

## Next chapter

**Chapter 13 — History + SQLite** (`GET /tasks` list, `/history` UI).
