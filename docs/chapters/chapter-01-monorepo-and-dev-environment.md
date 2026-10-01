# Chapter 1 — Monorepo and Dev Environment

| Field | Value |
|-------|--------|
| **Video slot** | 35 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/01-monorepo-and-dev-environment` |
| **Merged into** | `main` when complete |
| **Demo checkpoint** | `GET /health` → `{"status":"ok"}` and Next.js on port 3000 |

## Overview

Chapter 1 creates the **two-service monorepo** skeleton:

1. **`apps/web`** — Next.js frontend (placeholder home page until Chapters 11–12).
2. **`services/agent`** — FastAPI backend with a health endpoint (Playwright and LangGraph come in later chapters).

Shared repo files: root **README**, **`.env.example`**, **`.gitignore`**, and **`config/allowed_hosts.yaml`** (stub allowlist; enforced in Chapter 7).

## Prerequisites

- Chapter 0 docs on `main`.
- Node.js 20+ and Python 3.11+ installed.
- Branch: `git checkout main && git pull && git checkout -b chapter/01-monorepo-and-dev-environment`

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `.gitignore` | Create |
| 2 | `README.md` | Create |
| 3 | `.env.example` | Create |
| 4 | `config/allowed_hosts.yaml` | Create |
| 5 | `services/agent/pyproject.toml` | Create |
| 6 | `services/agent/app/__init__.py` | Create |
| 7 | `services/agent/app/config.py` | Create |
| 8 | `services/agent/app/main.py` | Create |
| 9 | `services/agent/README.md` | Create |
| 10 | `apps/web/` (entire app) | Create via `create-next-app` |
| 11 | `apps/web/app/page.tsx` | Modify (project placeholder) |
| 12 | `docs/chapters/chapter-01-monorepo-and-dev-environment.md` | Create (this file) |
| 13 | `docs/WORKFLOW.md` | Update chapter index |

---

## File reference (recording script)

### 1. `.gitignore`

**Purpose:** Keep secrets, dependencies, and build artifacts out of Git.

**Covers:** `node_modules`, Python `.venv`, `.env`, Next.js `.next`, future Playwright and SQLite artifacts.

---

### 2. `README.md` (repository root)

**Purpose:** Entry point for contributors and video viewers cloning the repo.

**Contents:** Links to PRD, chapter guide, workflow doc; quick-start commands for agent + web; folder layout diagram.

**On camera:** Show quick start, run both services, curl health check.

---

### 3. `.env.example`

**Purpose:** Template for environment variables used across chapters (Groq, LangSmith, agent limits, Next public URL).

**Note:** Copy to `.env` locally; never commit real keys. Chapter 1 only needs defaults for the API; keys become required in Chapter 4+.

---

### 4. `config/allowed_hosts.yaml`

**Purpose:** Single source of truth for **which hosts** the browser agent may visit (PRD §8).

**Chapter 1:** Wikipedia/Wikimedia entries only as a placeholder. Chapter 7 loads and enforces this file in Python.

---

### 5. `services/agent/pyproject.toml`

**Purpose:** Python project metadata and dependencies for the agent service.

**Dependencies (Chapter 1):** `fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`. Playwright and LangChain are added in later chapters.

**Install:** `pip install -e .` from `services/agent/`.

---

### 6. `services/agent/app/__init__.py`

**Purpose:** Marks `app` as a Python package so `uvicorn app.main:app` resolves imports.

---

### 7. `services/agent/app/config.py`

**Purpose:** Centralized settings via **Pydantic Settings** (host, port, app name, debug flag).

**Environment:** Reads optional `.env` for local overrides. Keeps `main.py` free of hard-coded configuration.

---

### 8. `services/agent/app/main.py`

**Purpose:** FastAPI application instance and first HTTP routes.

**Routes:**

| Method | Path | Behavior |
|--------|------|----------|
| GET | `/health` | Returns `{"status":"ok"}` — **Chapter 1 checkpoint** |
| GET | `/` | Service name + pointer to `/docs` |

**CORS:** Allows `localhost:3000` so the Next.js app can call the API in later chapters.

**Run:** `uvicorn app.main:app --reload --port 8000`

---

### 9. `services/agent/README.md`

**Purpose:** Agent-specific setup and run instructions (duplicate of root README section for developers working only in `services/agent/`).

---

### 10. `apps/web/` (Next.js application)

**Purpose:** Frontend application root generated with Create Next App.

**Stack:** Next.js (App Router), React 19, TypeScript, Tailwind CSS, ESLint.

**Scripts:**

| Command | Effect |
|---------|--------|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build |
| `npm run lint` | ESLint |

**Key paths:**

- `apps/web/app/layout.tsx` — Root layout and fonts.
- `apps/web/app/globals.css` — Tailwind entry.
- `apps/web/package.json` — Dependencies and scripts.

**On camera:** Run `npm install` once, then `npm run dev`.

---

### 11. `apps/web/app/page.tsx`

**Purpose:** Temporary **home page** for Chapter 1 (replaced by marketing landing in Chapter 11).

**UI:** Short title and note that `/health` on the agent API is the backend checkpoint.

**On camera:** Open `http://localhost:3000` and show the placeholder card.

---

### 12. `docs/chapters/chapter-01-monorepo-and-dev-environment.md`

**Purpose:** This document — build order and per-file narration for recording.

---

### 13. `docs/WORKFLOW.md`

**Purpose:** Update the chapter index table to link Chapter 1 branch and doc.

---

## Demo checkpoint (on camera)

1. Terminal A — agent:
   ```bash
   cd services/agent
   conda deactivate   # if you use Conda — until (base) is gone
   python3 -m venv .venv && source .venv/bin/activate
   which pip          # must show .../services/agent/.venv/bin/pip
   pip install -e .
   playwright install chromium
   uvicorn app.main:app --reload --port 8000
   ```
   **On camera:** Mention macOS/Homebrew Python blocks global `pip` (PEP 668); the project always uses `.venv`.
2. Terminal B — web:
   ```bash
   cd apps/web
   npm install
   npm run dev
   ```
3. `curl http://localhost:8000/health` → `{"status":"ok"}`
4. Browser → `http://localhost:3000` → placeholder page loads

## Suggested commits

1. `chore: add gitignore and root readme`
2. `feat(agent): add FastAPI health endpoint`
3. `feat(web): scaffold Next.js placeholder`
4. `docs: add chapter 01 build guide`

## Next chapter

**Chapter 2 — FastAPI + Playwright smoke:** branch `chapter/02-fastapi-playwright-smoke`, first real browser navigation to Wikipedia.
