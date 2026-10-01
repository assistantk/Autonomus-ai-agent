# Chapter 2 — FastAPI + Playwright Smoke

| Field | Value |
|-------|--------|
| **Video slot** | 40 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/02-fastapi-playwright-smoke` |
| **Demo checkpoint** | `POST /debug/navigate` to Wikipedia returns title + JSON snippet |

## Overview

Chapter 2 adds **real browser automation** to the agent service:

- **Playwright** Chromium launches when FastAPI starts and closes on shutdown.
- **`POST /debug/navigate`** opens an allowlisted URL and returns page metadata.
- **Allowlist enforcement** reads `config/allowed_hosts.yaml` before any navigation (full domain list expanded in Chapter 7).

This is the first end-to-end proof that Python controls a browser inside the API process.

## Prerequisites

- Chapter 1 merged on `main`.
- Install browser binaries once:
  ```bash
  cd services/agent
  source .venv/bin/activate
  pip install -e .
  playwright install chromium
  ```
- Optional: `HEADLESS=false` in `.env` to show the browser window while recording.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/pyproject.toml` | Modify — add `playwright`, `pyyaml` |
| 2 | `services/agent/app/paths.py` | Create — repo root + default allowlist path |
| 3 | `services/agent/app/config.py` | Modify — `headless`, timeout, allowlist path |
| 4 | `services/agent/app/security/allowlist.py` | Create — load YAML + `assert_url_allowed` |
| 5 | `services/agent/app/security/__init__.py` | Create |
| 6 | `services/agent/app/browser/manager.py` | Create — Playwright lifecycle + navigate |
| 7 | `services/agent/app/browser/__init__.py` | Create |
| 8 | `services/agent/app/schemas/debug.py` | Create — request/response models |
| 9 | `services/agent/app/schemas/__init__.py` | Create |
| 10 | `services/agent/app/api/routes/debug.py` | Create — `/debug/navigate` |
| 11 | `services/agent/app/api/routes/__init__.py` | Create |
| 12 | `services/agent/app/api/__init__.py` | Create |
| 13 | `services/agent/app/main.py` | Modify — lifespan + router |
| 14 | `services/agent/README.md` | Modify — Playwright install + debug endpoint |
| 15 | `docs/chapters/chapter-02-fastapi-playwright-smoke.md` | Create (this file) |

---

## File reference (recording script)

### 1. `services/agent/pyproject.toml`

**Purpose:** Declare Playwright and PyYAML dependencies.

**On camera:** Run `pip install -e .` after editing.

---

### 2. `services/agent/app/paths.py`

**Purpose:** Resolve the **repository root** from the Python package so config files in `config/` work regardless of the current working directory.

**Exports:** `REPO_ROOT`, `DEFAULT_ALLOWLIST_PATH`.

---

### 3. `services/agent/app/config.py`

**Purpose:** Extended settings for browser automation.

| Setting | Env | Default | Meaning |
|---------|-----|---------|---------|
| `headless` | `HEADLESS` | `true` | Chromium visible when `false` |
| `navigation_timeout_ms` | — | `30000` | `page.goto` timeout |
| `allowlist_path` | — | `config/allowed_hosts.yaml` | Host allowlist file |

---

### 4. `services/agent/app/security/allowlist.py`

**Purpose:** Load allowed hostnames and reject disallowed URLs **before** Playwright runs.

**Functions:**

- `load_allowed_hosts()` — parses YAML `hosts` list (cached).
- `assert_url_allowed(url)` — raises **403** if hostname not listed, **400** for invalid URL.

**On camera:** Show `config/allowed_hosts.yaml` next to this file.

---

### 5. `services/agent/app/browser/manager.py`

**Purpose:** Single **BrowserManager** per API process.

**Methods:**

- `start()` / `stop()` — launch and tear down Chromium via `async_playwright`.
- `navigate_and_extract(url)` — new tab → `goto` → `title`, `final_url`, first 500 chars of body text → close tab.

**Design note:** One shared browser, **new page per request** (simple and safe for the smoke endpoint).

---

### 6. `services/agent/app/schemas/debug.py`

**Purpose:** Typed API contract for Swagger.

- `NavigateRequest` — `{ "url": "https://..." }`
- `NavigateResponse` — `title`, `final_url`, `text_snippet`

---

### 7. `services/agent/app/api/routes/debug.py`

**Purpose:** Debug routes for development and video demos (not for production agents long-term).

**Endpoint:** `POST /debug/navigate`

**Flow:** Validate body → allowlist → `browser_manager.navigate_and_extract` → JSON response.

---

### 8. `services/agent/app/main.py`

**Purpose:** Wire lifespan and routes.

**Lifespan:** On startup, assign `app.state.browser_manager` and call `start()`. On shutdown, `stop()`.

**Health:** `/health` includes `"browser": "up"` when Chromium is running.

**Router:** `app.include_router(debug.router)`.

---

## Demo checkpoint (on camera)

1. Start API (with venv + Playwright installed):
   ```bash
   cd services/agent
   source .venv/bin/activate
   uvicorn app.main:app --reload --port 8000
   ```
2. Open Swagger: [http://localhost:8000/docs](http://localhost:8000/docs)
3. Execute `POST /debug/navigate`:
   ```json
   { "url": "https://en.wikipedia.org/wiki/Python" }
   ```
4. Expect 200 with `title`, `final_url`, non-empty `text_snippet`.
5. (Optional) `POST` with `https://example.com` → **403** allowlist error.

## Suggested commits

1. `feat(agent): add allowlist loader and paths helper`
2. `feat(agent): add Playwright browser manager and lifespan`
3. `feat(agent): add POST /debug/navigate smoke endpoint`
4. `docs: add chapter 02 build guide`

## Next chapter

**Chapter 3 — Page observation:** snapshot interactable elements with numeric refs + screenshot (`GET /debug/snapshot`).
