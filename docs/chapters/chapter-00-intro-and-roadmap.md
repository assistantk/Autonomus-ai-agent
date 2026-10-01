# Chapter 0 — Intro and Roadmap

| Field | Value |
|-------|--------|
| **Video slot** | 20 minutes (see `youtube_implementation_chapters.md`) |
| **Git branch** | Documentation on `main` (no dedicated code branch required) |
| **Demo checkpoint** | Explain scope and architecture; no application code yet |

## Overview

Chapter 0 is **planning and orientation** for the Autonomous AI Web Agent. Viewers (and you, when recording) align on what the product does, what it explicitly does not do, and how the rest of the video chapters map to the repository.

The agent:

- Accepts natural-language prompts.
- Controls a real browser (Playwright) via a LangGraph loop.
- Returns **recommendations and outbound links** only (no cart, checkout, or payments).
- Operates on an **allowlisted** set of sites (PRD §8).

The stack:

- **Next.js 15** — landing (`/`) and dashboard (`/app`) in later chapters.
- **FastAPI** — agent API and SSE in later chapters.
- **LangGraph + LangChain + Groq** — reasoning and structured actions.
- **LangSmith** — LLM tracing (Chapter 9).
- **SQLite** — task history (Chapter 13).

Recording rules: **12-hour total video**, **no on-camera debugging** (rehearse off-camera first).

## Repository files (already on `main` before Chapter 1)

Build order for **documentation only** — these exist before any app scaffold.

### 1. `ai_browser_agent_specification.md`

**Role:** Product Requirement Document and technical architecture.

**What to show on camera:** §7 (recommendations + links only), §8 (curated sources), §6 (LangSmith), architecture diagram in §4.

### 2. `youtube_implementation_chapters.md`

**Role:** Master chapter list with minute budget (720 minutes), demo checkpoints, and locked technology decisions.

**What to show on camera:** Chapter overview table and recording rules.

### 3. `docs/WORKFLOW.md`

**Role:** How branches, merges, and per-chapter docs work for this repo.

**What to show on camera:** Branch naming, one doc per chapter, merge into `main`, keep chapter branches.

### 4. `docs/chapters/chapter-00-intro-and-roadmap.md`

**Role:** This file — recording script for Chapter 0.

## Suggested recording flow

1. State the product in one sentence (research agent → links, not checkout).
2. Open PRD §7–§8 and name the five core domains + extended domains.
3. Draw or show architecture: Next.js ↔ SSE ↔ FastAPI ↔ LangGraph ↔ Playwright ↔ LangSmith.
4. Open `youtube_implementation_chapters.md` — 12-hour structure, no live debugging.
5. Open `docs/WORKFLOW.md` — how the GitHub repo is organized by chapter.
6. Tease Chapter 1: monorepo, two services, health checks.

## Verification

No commands required. Checkpoint is **narrative complete** and viewer knows where Chapter 1 starts.

## Next chapter

**Chapter 1 — Monorepo and dev environment:** branch `chapter/01-monorepo-and-dev-environment`, doc `docs/chapters/chapter-01-monorepo-and-dev-environment.md`.
