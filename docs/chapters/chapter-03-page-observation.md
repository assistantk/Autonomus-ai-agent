# Chapter 3 — Page Observation (Observe)

| Field | Value |
|-------|--------|
| **Video slot** | 45 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/03-page-observation` |
| **Demo checkpoint** | `GET /debug/snapshot` returns refs + `snapshot_text` + PNG on disk when `persist=true` |

## Overview

Chapter 3 implements the **Observe** step inputs for the future agent loop:

- Collect up to **80 visible interactable elements** with stable numeric **`ref`** IDs.
- Build **`snapshot_text`** — a compact listing for the LLM (no vision required in MVP).
- Capture a **PNG screenshot** as base64 in the JSON response (SSE streaming comes in Chapter 10).
- Optional **`persist=true`** writes the PNG under `services/agent/data/snapshots/` for recording demos.

Allowlist rules from Chapter 2 still apply before navigation.

## Prerequisites

- Chapter 2 merged on `main`.
- Agent running with Playwright Chromium installed.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/observe/page_snapshot.py` | Create |
| 2 | `services/agent/app/observe/__init__.py` | Create |
| 3 | `services/agent/app/schemas/snapshot.py` | Create |
| 4 | `services/agent/app/config.py` | Modify — `max_snapshot_refs`, `snapshot_output_dir` |
| 5 | `services/agent/app/browser/manager.py` | Modify — `open_page`, `capture_page_snapshot` |
| 6 | `services/agent/app/api/routes/debug.py` | Modify — `GET /debug/snapshot` |
| 7 | `.gitignore` | Modify — ignore `services/agent/data/` |
| 8 | `services/agent/README.md` | Modify — snapshot curl example |
| 9 | `docs/chapters/chapter-03-page-observation.md` | Create (this file) |

---

## File reference (recording script)

### 1. `services/agent/app/observe/page_snapshot.py`

**Purpose:** Core observation logic (Playwright page in memory → structured snapshot).

**Functions:**

| Function | Role |
|----------|------|
| `capture_interactables(page, max_refs)` | Runs in-page JS to list visible links, buttons, inputs, etc. |
| `format_snapshot_text(...)` | Formats `[ref] role "label" href=...` lines for the LLM |
| `capture_screenshot_base64(page)` | Viewport PNG → base64 |
| `build_page_snapshot(page, max_refs)` | Combines title, URL, elements, text, screenshot |

**In-page JS:** Queries `a[href]`, `button`, `input`, `textarea`, `select`, `[role=button]`, `[role=link]`, filters hidden/zero-size nodes, caps count.

---

### 2. `services/agent/app/schemas/snapshot.py`

**Purpose:** OpenAPI models for snapshot responses.

- `SnapshotElement` — one row per ref (`ref`, `tag`, `role`, `name`, `href`, `input_type`).
- `PageSnapshotResponse` — full payload including `snapshot_text` and `screenshot_base64`.

---

### 3. `services/agent/app/config.py`

**New settings:**

| Setting | Default | Meaning |
|---------|---------|---------|
| `max_snapshot_refs` | `80` | Cap on interactable list length |
| `snapshot_output_dir` | `data/snapshots` | Relative to `services/agent/` when persisting PNG |

---

### 4. `services/agent/app/browser/manager.py`

**Purpose:** Reuse browser tabs via `open_page(url)` context manager.

**New method:** `capture_page_snapshot(url, persist=False)` — navigates, calls `build_page_snapshot`, optionally saves PNG.

**Refactor:** `navigate_and_extract` now uses `open_page` (same goto/timeout behavior as Chapter 2).

---

### 5. `services/agent/app/api/routes/debug.py`

**New endpoint:** `GET /debug/snapshot`

| Query param | Required | Description |
|-------------|----------|-------------|
| `url` | yes | Allowlisted page URL |
| `persist` | no (default `false`) | Save PNG under `data/snapshots/` |

**On camera:** Show Swagger or curl; scroll JSON to `snapshot_text` and `elements`; open saved PNG if `persist=true`.

---

### 6. `.gitignore`

**Purpose:** Do not commit generated snapshot PNGs under `services/agent/data/`.

---

## Demo checkpoint (on camera)

1. Start API:
   ```bash
   cd services/agent
   source .venv/bin/activate
   uvicorn app.main:app --reload --port 8000
   ```
2. Snapshot with disk artifact:
   ```bash
   curl -s "http://localhost:8000/debug/snapshot?url=https://en.wikipedia.org/wiki/Python&persist=true" \
     | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['element_count'], 'refs'); print(d['snapshot_text'][:500]); print('saved:', d.get('screenshot_path'))"
   ```
3. Open the PNG path under `services/agent/data/snapshots/`.
4. Confirm `elements[0].ref == 1` and labels look reasonable.

## Suggested commits

1. `feat(agent): add page snapshot observation module`
2. `feat(agent): add GET /debug/snapshot with optional persist`
3. `docs: add chapter 03 build guide`

## Next chapter

**Chapter 4 — Action schema and LLM:** structured `AgentAction` from Groq + `POST /debug/one-step`.
