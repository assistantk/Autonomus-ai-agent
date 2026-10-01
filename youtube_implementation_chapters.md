# YouTube Implementation Chapters — Autonomous AI Web Agent

This file is the **step-by-step build script** for **one long-form YouTube video (max 12 hours)**. Complete each chapter **in order**; every chapter ends with a **demo checkpoint**.  
Product reference: [`ai_browser_agent_specification.md`](./ai_browser_agent_specification.md)

**Language policy:** All project documentation, code comments, UI copy, and commit messages must be **English only**.

---

## Recording rules (non-negotiable)

| Rule | Detail |
|------|--------|
| **Hard time cap** | **12:00:00** total recording — entire project shipped within this window. |
| **No on-camera debugging** | Do not record fixing bugs, reading stack traces, or trial-and-error. **Rehearse each chapter off-camera** until the demo checkpoint passes once cleanly. |
| **On-camera failures** | If a demo fails while recording: **cut**, fix off-camera, **retake the segment** (do not debug live). |
| **Known-good paths** | Use pre-tested prompts from Chapter 15; allowlist and env verified before pressing Record. |
| **LangSmith** | Inspect traces **off-camera**; on-camera only a short “here is the trace for this task” walkthrough. |

**Off-camera prep (before the 12h session):** Read PRD §6–§8, create LangSmith + Groq accounts, run Chapter 1–6 once silently, save working `.env`.

---

## Locked decisions (state once in Chapter 0)

| Topic | Choice |
|--------|--------|
| Browser engine | **Playwright** (Python, async) |
| Agent stack | **LangGraph + LangChain** (no `browser-use` in v1) |
| UI streaming | **SSE** (logs + screenshot after each step) |
| Database | **SQLite + SQLAlchemy** (Chapters 13–14) |
| Job queue | **No Redis** — one active task at a time |
| LLM | **Groq** via env; provider switcher in Chapter 16 |
| Observability | **LangSmith** (PRD §6 — simplest for LangGraph) |
| Product scope | **Recommendations + links only** — no cart or checkout |
| Web sources | **Allowlist** per PRD §8 |
| Frontend routes | **`/`** landing, **`/app`** dashboard, **`/app/history`** |

---

## Chapter overview (12-hour budget)

**Total: 720 minutes (12:00:00).** Cumulative timestamps assume you start Chapter 0 at `0:00:00`.

| Ch. | Title | Min | Cumulative | Demo output |
|-----|--------|-----|------------|-------------|
| 0 | Intro and roadmap | 20 | 0:20 | Scope + architecture diagram |
| 1 | Monorepo and dev environment | 35 | 0:55 | Health checks both services |
| 2 | FastAPI + Playwright smoke | 40 | 1:35 | Wikipedia navigate JSON |
| 3 | Page observation (Observe) | 45 | 2:20 | Ref list + screenshot file |
| 4 | Action schema and LLM | 45 | 3:05 | One structured action |
| 5 | Simple loop (pre-LangGraph) | 40 | 3:45 | 5–7 steps JSON |
| 6 | LangGraph full graph | 75 | 5:00 | Task ends with `done` |
| 7 | Allowlist and domain routing | 30 | 5:30 | Blocked `example.com` |
| 8 | RecommendationItem output | 35 | 6:05 | 3–5 items with URLs |
| 9 | LangSmith monitoring | 30 | 6:35 | Trace visible in LangSmith UI |
| 10 | SSE stream from FastAPI | 40 | 7:15 | Live events during task |
| 11 | Marketing landing page (`/`) | 45 | 8:00 | CTA → `/app` |
| 12 | Agent dashboard (`/app`) | 55 | 8:55 | End-to-end task from UI |
| 13 | History + SQLite | 40 | 9:35 | Past tasks after refresh |
| 14 | Artifacts + HITL | 30 | 10:05 | JSON/CSV/MD export + resume |
| 15 | Core domain demos (all five) | 35 | 10:40 | Knowledge → news → electronics → market → fashion |
| 16 | UI polish + settings | 35 | 11:15 | Shadcn, toggles, thumbnail-ready |
| 17 | Extended domains montage | 25 | 11:40 | Travel + entertainment + reviews (quick) |
| 18 | Wrap-up and ship | 20 | **12:00** | README, `.env.example`, final 2-min demo |

---

## Chapter 0 — Intro and roadmap (20 min)

**Goal:** Viewers know what we build, what we skip, and the 12-hour contract.

**Say / show:**
- Autonomous web agent: prompt → browser → recommendations + **links** (PRD §7)
- Five core domains + three extended (PRD §8.1)
- Architecture: Next.js (`/` + `/app`) ↔ SSE ↔ FastAPI ↔ LangGraph ↔ Playwright ↔ **LangSmith**
- **No debugging on video** — polished implementation only

**Checklist:**
- [ ] Walk through `ai_browser_agent_specification.md` (§6–§8)
- [ ] Show this chapter table (720 min total)
- [ ] Prerequisites: Node 20+, Python 3.11+, Git, Groq key, LangSmith key

**Checkpoint:** No code on screen yet.

---

## Chapter 1 — Monorepo and dev environment (35 min)

**Goal:** Standard repo layout for two services.

**Suggested structure:**
```text
Autonomous_Web_Agent/
├── apps/web/                 # Next.js 15
├── services/agent/           # FastAPI + agent
├── packages/shared/          # (optional) shared types
├── config/
│   └── allowed_hosts.yaml
├── ai_browser_agent_specification.md
├── youtube_implementation_chapters.md
├── .env.example
└── README.md
```

**Tasks:**
- [ ] `apps/web`: Next.js 15, Tailwind
- [ ] `services/agent`: `pyproject.toml` or `requirements.txt`, venv
- [ ] `playwright install chromium`
- [ ] `.env.example`: `GROQ_API_KEY`, `AGENT_MAX_STEPS=25`, `HEADLESS=false`, LangSmith vars (Chapter 9)
- [ ] README: run both services

**Demo checkpoint:**
- `GET http://localhost:8000/health` → `{"status":"ok"}`
- `http://localhost:3000` → temporary placeholder

---

## Chapter 2 — FastAPI + Playwright smoke (40 min)

**Suggested modules:**
- `services/agent/app/main.py`
- `services/agent/app/browser/manager.py`
- `services/agent/app/api/routes/debug.py` — `POST /debug/navigate`

**Tasks:**
- [ ] Lifespan: open/close browser
- [ ] Initial allowlist: `wikipedia.org`, `wikimedia.org`
- [ ] Return `title`, `final_url`, `text_snippet` (500 chars)

**Demo checkpoint:** `https://en.wikipedia.org/wiki/Python` → JSON in Swagger/curl (one take).

---

## Chapter 3 — Page observation (Observe) (45 min)

**Tasks:**
- [ ] `observe/page_snapshot.py`: links, buttons, inputs with numeric **ref**
- [ ] Cap refs (~80)
- [ ] Screenshot PNG → base64 internally
- [ ] `GET /debug/snapshot?url=...`

**Demo checkpoint:** Ref list + saved image (rehearsed URL).

---

## Chapter 4 — Action schema and LLM (45 min)

**Models:**
- `AgentAction`: `thought`, `action_type`, `ref`, `text`, `url`, `reason`
- `action_type`: `navigate` | `click` | `type` | `scroll` | `wait` | `extract` | `done` | `need_human`

**Tasks:**
- [ ] `llm/client.py` — Groq via LangChain
- [ ] `with_structured_output(AgentAction)`
- [ ] `POST /debug/one-step`

**Demo checkpoint:** Prompt "Search for Python on Wikipedia" → valid action (pre-rehearsed).

---

## Chapter 5 — Simple loop (pre-LangGraph) (40 min)

**Tasks:**
- [ ] `runner/simple_loop.py`
- [ ] `POST /tasks/run-sync` — `{ "prompt", "start_url" }`

**Demo checkpoint:** Wikipedia task 5–7 steps JSON (no pauses for errors on camera).

---

## Chapter 6 — LangGraph (75 min)

**Nodes:** `plan` → `observe` → `act` → `execute` → `evaluate` → `complete` (conditional edges for `done`, `need_human`, max steps).

**Tasks:**
- [ ] Typed state
- [ ] Async `POST /tasks` + `task_id`

**Demo checkpoint:** Rehearsed prompt → `done` with extract (single continuous demo).

---

## Chapter 7 — Allowlist and domains (30 min)

**Tasks:**
- [ ] `config/allowed_hosts.yaml`
- [ ] `security/allowlist.py` — `assert_allowed(url)`
- [ ] (Optional) `domain_router.py`

**Starter hosts:** PRD §8.2 + Extended hosts for Chapter 17 montage.

**Demo checkpoint:** `https://example.com` → 403 (instant, no debugging).

---

## Chapter 8 — RecommendationItem output (35 min)

**Schema:** PRD §7 — `title`, `url`, optional `summary`, `price`, `image_url`, `source_site`.

**Tasks:**
- [ ] `TaskResult` with `items`, `steps_count`, `sources_used`
- [ ] Allowlist validation on every `url`

**Demo checkpoint:** Swagger shows 3 items with links (canned or live — must work first take).

---

## Chapter 9 — LangSmith monitoring (30 min)

**Goal:** PRD §6 — traces for every graph run.

**Tasks:**
- [ ] `.env`: `LANGSMITH_TRACING=true`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT=autonomous-web-agent`
- [ ] Optional: `LANGCHAIN_PROJECT` / metadata `task_id` on invoke
- [ ] No custom dashboard — use LangSmith UI only

**Why LangSmith (say briefly on camera):** Native LangGraph tracing; Langfuse is fine later but needs extra callback wiring.

**Demo checkpoint:**
- Run one rehearsed task
- Show LangSmith trace tree (plan/act steps, latency) — **under 5 minutes on camera**

**Off-camera:** Confirm every node appears before recording this chapter.

---

## Chapter 10 — SSE stream (40 min)

**Event types:** `status`, `thought`, `action`, `screenshot`, `result`, `error`

**Tasks:**
- [ ] `GET /tasks/{id}/stream`
- [ ] Async event queue from runner

**Demo checkpoint:** `curl -N` or minimal page — events flow during rehearsed task.

---

## Chapter 11 — Marketing landing page `/` (45 min)

**Goal:** Public product page (PRD §2.2, §9 guideline 8).

**Sections (suggested):**
- Hero: value prop — "Research the web, get links, no checkout"
- How it works: prompt → agent → recommendations
- Curated sources grid (icons/names from PRD §8.3 — five core + "more")
- Trust/limitations: allowlist, no cart, HITL for CAPTCHA
- CTA button → **`/app`**
- Footer: GitHub / docs link placeholder

**Tasks:**
- [ ] Tailwind layout; Shadcn `Button`, `Card` if time
- [ ] Responsive hero + source grid
- [ ] `apps/web/app/page.tsx` — landing only (no agent logic here)
- [ ] Shared `SiteHeader` with nav: Home | App | History

**Demo checkpoint:** Scroll landing → click CTA → navigates to `/app` (even if app is stub initially, finalize in Ch. 12).

---

## Chapter 12 — Agent dashboard `/app` (55 min)

**Goal:** Main product UI for recording.

**Tasks:**
- [ ] `apps/web/app/app/page.tsx` — prompt, Run, domain hint
- [ ] `AgentTimeline`, `ScreenshotPanel`, `ResultsList`
- [ ] Zustand or React state + EventSource SSE
- [ ] `NEXT_PUBLIC_AGENT_URL`
- [ ] External result links: `target=_blank` `rel=noopener`

**Demo checkpoint:** One rehearsed end-to-end task from `/app` (no error recovery on camera).

---

## Chapter 13 — History + SQLite (40 min)

**Tasks:**
- [ ] SQLAlchemy: `Task`, optional `TaskStep`, `Artifact`
- [ ] `GET /tasks`, `GET /tasks/{id}`
- [ ] `/app/history` — list + detail

**Demo checkpoint:** Refresh — previous task visible.

---

## Chapter 14 — Artifacts + HITL (30 min)

**Tasks:**
- [ ] Export JSON, CSV, Markdown
- [ ] `need_human` → paused + SSE
- [ ] `POST /tasks/{id}/resume`

**Demo checkpoint:** Rehearsed pause/resume script (do not discover HITL bugs on camera).

---

## Chapter 15 — Core domain demos (35 min)

**Format:** Fast montage — one successful run each, no narration during failures.

| Order | Domain | Rehearsed prompt |
|-------|--------|------------------|
| 1 | Knowledge | Five facts about Tesla + Wikipedia/Britannica links |
| 2 | News | Three AI headlines today — BBC + Reuters |
| 3 | Electronics | Laptops under $800 — Best Buy + Newegg |
| 4 | Marketplace | Earbuds under $50 — Amazon + eBay |
| 5 | Fashion | Five women's running shoes — Nike + ASOS |

**Checklist:** `HEADLESS=false`, `max_steps=25`, headed browser visible.

**Checkpoint:** All five complete PRD §8.1 core coverage.

---

## Chapter 16 — UI polish + settings (35 min)

**Tasks:**
- [ ] Shadcn polish on landing + `/app`
- [ ] Settings: max steps, headless (API keys stay in env)
- [ ] Light Framer Motion on timeline (optional)

**Demo checkpoint:** Thumbnail-ready landing + dashboard frame.

---

## Chapter 17 — Extended domains montage (25 min)

**Quick demos only (PRD Extended):**

- Travel: Google Flights NYC→London — links only
- Entertainment: IMDb + Rotten Tomatoes — one sci-fi query
- Reviews: Wirecutter + RTINGS — one TV query

**Checkpoint:** Mention Extended tier; do not deep-dive if time is tight.

---

## Chapter 18 — Wrap-up and ship (20 min)

**Tasks:**
- [ ] Final README: install, env, LangSmith, allowlist
- [ ] `.env.example` complete
- [ ] Limitations: CAPTCHA, pricing, ToS

**Checkpoint:** Single **2-minute** uninterrupted demo: landing → `/app` → prompt → results + links.

---

## Pre-record checklist (once, before the 12h take)

- [ ] Every chapter demo passed **off-camera** at least once
- [ ] `.env`: Groq + LangSmith + `HEADLESS=false`
- [ ] Chapter 15 prompts tested same day
- [ ] OBS/scene tested; RAM free
- [ ] Cumulative timestamp table printed for chapter markers

---

## YouTube chapter timestamps

Build from the **cumulative** column in the overview table, e.g.:

```text
0:00:00 — Chapter 0: Intro
0:20:00 — Chapter 1: Monorepo
0:55:00 — Chapter 2: Playwright smoke
...
11:40:00 — Chapter 17: Extended montage
12:00:00 — Chapter 18: Wrap-up
```

---

## PRD alignment

| PRD | Chapters |
|-----|----------|
| Phase 1 | 1 |
| Phase 2 | 2–8 |
| Phase 3 | 10 |
| Phase 3b (Observability) | 9 |
| Phase 3c (Landing + app) | 11–12 |
| Phase 4 | 14 |
| Phase 5 | 13, 15–18 |
| §6 LangSmith | 9 |
| §7 Scope | 0, 8, 15 |
| §8 Allowlist | 7, 15–17 |
| §9 Guidelines | All |

---

*Last updated: aligned with `ai_browser_agent_specification.md` (12h recording, LangSmith, landing + `/app`).*
