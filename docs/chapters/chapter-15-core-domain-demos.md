# Chapter 15 — Core domain demos

| Field | Value |
|-------|--------|
| **Video slot** | 35 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/15-core-domain-demos` |
| **Demo checkpoint** | Five successful runs (knowledge → news → electronics → marketplace → fashion) with links visible on `/app` |

## Overview

Chapter 15 is **recording prep**, not a large code drop. The product already exposes all five **PRD §8.1 core** workflows. This chapter documents the **montage order**, **rehearsed prompts**, and **env settings** so you do not debug on camera.

| Order | Workflow id | Sidebar label | Sources |
|-------|-------------|---------------|---------|
| 1 | `knowledge` | Articles & books | Wikipedia, Britannica |
| 2 | `news` | News & headlines | BBC News, Reuters |
| 3 | `electronics` | Consumer electronics | Best Buy, Newegg |
| 4 | `marketplace` | Products & marketplace | Amazon, eBay |
| 5 | `fashion` | Fashion & apparel | Nike, ASOS |

## Prerequisites

- Chapter 14 merged on `main` (export + pause/resume).
- Branch: `git checkout main && git checkout -b chapter/15-core-domain-demos`
- Groq key valid; allowlist unchanged (`config/allowed_hosts.yaml`).

## Recording environment

Set in `services/agent/.env` **before** rehearse and record:

```bash
HEADLESS=false          # headed browser in live preview
AGENT_MAX_STEPS=25      # montage runs (default dev is often 10)
```

Restart uvicorn after changing env. Web app: `NEXT_PUBLIC_AGENT_URL=http://localhost:8000`.

**Same-day rule:** Run all five prompts once on the day you record (`youtube_implementation_chapters.md`).

## Montage script (copy-paste prompts)

Use **Start search** on `/app`. Wait for **Your links** (or a clear partial message). Optional: show **Download JSON** once to tie back to Chapter 14.

| # | Category | Prompt |
|---|----------|--------|
| 1 | Articles & books | Give five short facts about Nikola Tesla and link to Wikipedia or Britannica articles for each. |
| 2 | News & headlines | List three AI-related headlines from today with one line each and links to BBC or Reuters articles. |
| 3 | Consumer electronics | Find laptops under $800 on Best Buy or Newegg — product links only. |
| 4 | Products & marketplace | Find wireless earbuds under $50 on Amazon or eBay — links only, no checkout. |
| 5 | Fashion & apparel | Suggest five women's running shoes with links on Nike or ASOS. |

Shorter alternates and smoke-test prompts live in `docs/test-prompts.md`.

## On-camera flow (suggested)

1. Wide shot: dashboard + sidebar category visible.
2. Per domain: paste prompt → **Start search** → cut on progress bar / preview → hold on results list (3–5 links).
3. No narration over failures; re-run off camera until green, then record the winning take.
4. Closing line: all five PRD core domains covered; Extended domains in Chapter 17.

## Troubleshooting (off camera)

| Issue | Action |
|-------|--------|
| Groq rate limit | Pause 60s; reduce parallel tabs; rehearse one domain at a time. |
| Empty links at max steps | Retry with shorter prompt; confirm `AGENT_MAX_STEPS=25`. |
| Wrong retailer | Confirm sidebar category matches intent (see `docs/test-prompts.md` mistakes table). |
| Preview blank | Check agent logs; confirm Playwright and allowlist for the start URL. |

## File changes (this chapter)

| # | Path | Action |
|---|------|--------|
| 1 | `docs/chapters/chapter-15-core-domain-demos.md` | Create (this file) |
| 2 | `docs/test-prompts.md` | Montage prompt table + recording notes |
| 3 | `docs/WORKFLOW.md` | Chapter 15 branch row |

## Next chapter

**Chapter 16 — UI polish + settings** — landing/dashboard polish; settings for max steps and headless in UI (keys stay in env).
