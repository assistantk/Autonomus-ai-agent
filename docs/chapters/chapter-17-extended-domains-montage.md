# Chapter 17 — Extended domains montage

| Field | Value |
|-------|--------|
| **Video slot** | 25 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/17-extended-domains-montage` |
| **Demo checkpoint** | Three quick wins: travel → entertainment → expert reviews |

## Overview

Chapter 17 covers **PRD Extended** workflows (not the five core domains from Chapter 15). Same product surface — pick category, run search, show links — **no deep implementation chapter**.

| Order | Workflow id | Sidebar label | Sources |
|-------|-------------|---------------|---------|
| 1 | `travel` | Travel (info only) | Google Flights, Booking.com |
| 2 | `entertainment` | Movies & shows | IMDb, Rotten Tomatoes |
| 3 | `reviews` | Expert reviews | Wirecutter, RTINGS |

Hotel-style prompts start on **Booking.com** search; flight-style prompts start on **Google Flights** (Chapter 17 code tweak in `resolve_workflow_run`).

## Prerequisites

- Chapter 16 merged on `main` (run settings on `/app`).
- Rehearse with **Show browser window** and **Max steps** 25 in Run settings (or env).
- Groq daily quota: space runs; rate limits show as a friendly message in the UI.

## Montage script (recording day)

| # | Category | Prompt |
|---|----------|--------|
| 1 | Travel | Round-trip flight ideas from New York to London next month — links only, no booking. |
| 2 | Movies & shows | Find three highly rated sci-fi films from the last ten years with IMDb or Rotten Tomatoes links. |
| 3 | Expert reviews | Best mid-range 55-inch TVs according to Wirecutter or RTINGS — roundup links only. |

Alternates and smoke tests: `docs/test-prompts.md` (Travel / Entertainment / Reviews sections).

## On-camera notes

- Mention **Extended tier** once; do not narrate failures — re-run off camera until green.
- Keep each clip short: prompt → progress → link list.
- Chapter 18 follows with README, limitations, and a single 2-minute uninterrupted demo.

## File changes (this chapter)

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/workflows/registry.py` | Hotel vs flight start URL for `travel` |
| 2 | `docs/test-prompts.md` | Chapter 17 montage table |
| 3 | `docs/chapters/chapter-17-extended-domains-montage.md` | Create (this file) |
| 4 | `apps/web/lib/ui-copy.ts` | Clearer Groq daily limit copy |
| 5 | `docs/WORKFLOW.md` | Chapter 17 row |

## Next chapter

**Chapter 18 — Wrap-up and ship** — final README, `.env.example`, limitations, 2-minute demo script.
