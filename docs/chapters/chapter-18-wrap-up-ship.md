# Chapter 18 — Wrap-up and ship

| Field | Value |
|-------|--------|
| **Video slot** | 20 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/18-wrap-up-ship` |
| **Demo checkpoint** | One **2-minute** uninterrupted take: landing → workspace → prompt → links |

## Overview

Chapter 18 closes the build series: **shippable docs**, honest **limitations**, and a rehearsed **finale demo**. No new product features required.

| Deliverable | Location |
|-------------|----------|
| Final README | Repository root `README.md` |
| Env templates | `.env.example`, `apps/web/.env.example` |
| Limitations | `docs/LIMITATIONS.md` |
| This chapter | `docs/chapters/chapter-18-wrap-up-ship.md` |

## Prerequisites

- Chapters 15–17 rehearsed (or scripted) off-camera.
- Groq key valid; LangSmith optional but mention in outro if used in series.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `README.md` | Install, env table, allowlist, doc map |
| 2 | `.env.example` | Comment every variable |
| 3 | `apps/web/.env.example` | Web client env |
| 4 | `docs/LIMITATIONS.md` | Create — CAPTCHA, pricing, ToS, rate limits |
| 5 | `docs/WORKFLOW.md` | Chapter 18 row |
| 6 | `docs/chapters/chapter-18-wrap-up-ship.md` | Create (this file) |

---

## 2-minute uninterrupted demo script

**Goal:** One continuous recording, no cuts, thumbnail-friendly.

| Time | Action | Say (optional, short) |
|------|--------|------------------------|
| 0:00 | Browser on `/` — hero visible | “Autonomous research on trusted sites — links, not checkout.” |
| 0:15 | Click **Open app** → `/app` | “Pick a category, ask a question.” |
| 0:25 | Select **Articles & books**, paste a **short** prompt (see below) | — |
| 0:35 | **Start search** — point at progress + live preview | “Real browser, allowlisted hosts.” |
| 1:30 | Hold on **Your links** (3+ items) | “You open what you trust.” |
| 1:45 | Optional: one **Download JSON** click | “Exports for your notes.” |
| 1:55 | Cut to `/` or logo card | “Repo link in description — limitations in LIMITATIONS.md.” |

**Suggested prompt (known-good):**

```text
Give three short facts about the Python programming language with Wikipedia links.
```

Use **Run settings**: Show browser window ON, Max steps 15–25. Run once off-camera the same day.

**If something fails on camera:** Do not debug live — use your rehearsed successful take.

---

## Talking points (wrap-up segment)

- **Allowlist** in `config/allowed_hosts.yaml` — safety and PRD scope.
- **Env** for keys; **Run settings** for steps/headless.
- **History**, **export**, **pause/resume** recap in one sentence each.
- Point viewers to `docs/test-prompts.md` and chapter docs for self-study.

## Series complete

After merge to `main`, tag a release if desired (`v1.0.0-demo`). Pre-record checklist in `youtube_implementation_chapters.md` applies to the full 12-hour take.
