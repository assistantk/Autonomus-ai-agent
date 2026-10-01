# Product Requirement Document (PRD) & Technical Architecture
## Project: Autonomous AI Web Browser & Task Agent

---

## 1. Executive Summary
This project aims to build an **Autonomous AI Browser & Task Agent** capable of executing web-based research workflows using natural language prompts within a **curated set of domains and sources** (see §7–§8). The agent discovers options, summarizes them, and returns **direct links**—it does not checkout, add to cart, or complete purchases on behalf of the user.

Example prompts: "Find three laptop options under $800 on Newegg and Best Buy with links," "Summarize today's AI news from BBC and Reuters with links," or "Compare winter jackets on Nike and ASOS and list the top five with URLs."

The application combines a modern Next.js 15 web UI with a Python-based asynchronous Agent service powered by Playwright, LangGraph/LangChain, and LLMs (Groq / OpenAI / Anthropic).

---

## 2. Core Features & Capabilities

### 2.1 Agent Capabilities
* **Autonomous Web Navigation:** Open URLs, click buttons, fill forms, scroll, extract text, and capture screenshots.
* **Planning & Execution Loop:** Breaks down high-level user instructions into step-by-step actions (Thought -> Action -> Observation cycle).
* **Self-Correction & Re-planning:** Handles dynamic popups, overlays, anti-bot delays, and failed DOM selectors by re-analyzing the page state.
* **Human-in-the-Loop (HITL):** Asks the user for assistance when hitting CAPTCHAs, 2FA logins, or ambiguous prompts—not for payment or checkout (out of product scope).
* **Structured Data Extraction:** Parses unorganized web content into structured JSON schemas.

### 2.2 User Interface & Experience
* **Marketing Landing Page (`/`):** Public-facing page explaining the product (autonomous research agent, curated sources, recommendations + links only), feature highlights, allowed domain categories, and a primary CTA (e.g. "Open app" → `/app`).
* **Agent Dashboard (`/app`):** Signed-in or open MVP workspace where users submit prompts and watch the agent run.
* **Real-time Live Stream / Screencast:** Visual feedback showing what the browser agent is doing (SSE: logs + screenshot after each step; continuous screencast optional later).
* **Execution Logs & Thought Stream:** Interactive timeline displaying the agent's internal monologue, active plan, current action, and errors.
* **Task History & Replay:** History page to view previous tasks, generated artifacts (e.g., JSON, CSV, PDF), and replay step-by-step screenshots.
* **Settings & Model Switcher:** Capability to switch LLM providers (e.g., OpenAI GPT-4o, Groq Llama 3.3, Claude 3.5 Sonnet, or Local Ollama).

---

## 3. Technology Stack

### Frontend (Web Dashboard)
* **Framework:** Next.js 15 (App Router, Server Actions, React 19)
* **Styling:** Tailwind CSS, Shadcn UI
* **State & Real-time:** Zustand, Socket.io-client / EventSource (SSE)
* **Icons & Animation:** Lucide React, Framer Motion

### Backend & Agent Service (Python)
* **Framework:** FastAPI (AsyncIO)
* **Browser Automation:** Playwright (async; primary automation path for v1)
* **Agent Orchestration:** LangGraph / LangChain
* **LLM Integrations:** LangChain Community / OpenAI / Groq / Anthropic SDKs
* **LLM Observability:** **LangSmith** (traces for LangGraph/LangChain runs, token/latency visibility, debugging off-camera)
* **DOM & Vision Processing:** BeautifulSoup4, PIL, Pydantic (for structured outputs)

### Storage & Infrastructure
* **Database:** PostgreSQL (via Supabase or Neon DB)
* **ORM:** Drizzle ORM (Node.js) or SQLAlchemy / Prisma
* **Real-time Engine:** WebSockets or Server-Sent Events (SSE)
* **Task Queue / State Management:** Redis (Optional, for managing long-running tasks)

---

## 4. System Architecture & Workflow

```
[ Next.js Web UI ] <--- WebSocket / SSE ---> [ FastAPI Agent Server ]
       |                                              |
       |                                        +-----+-----+
       |                                        | LangGraph | (Agent State Loop)
       v                                        +-----+-----+
 [ PostgreSQL ]                                       |
 (Task Logs & Artifacts)                  +-----------+-----------+
                                          |                       |
                                   [ Playwright ]          [ LLM Engine ]
                                  (Browser Control)       (Vision + Action Plan)
                                                               |
                                                        [ LangSmith ]
                                                     (traces / monitoring)
```

### Agent Action Loop Architecture
1. **User Request:** User submits a prompt (e.g., "Find hotel options in Paris next month with links on Booking.com").
2. **Planner Node:** LLM breaks down the goal into a sequence of sub-goals.
3. **Observation Node:** Playwright captures page HTML, DOM tree (filtered for interactable elements), and screenshot.
4. **Action Node:** LLM evaluates the state and outputs the next action (e.g., `CLICK(selector="#search-btn")`, `TYPE(selector="#input", text="NYC")`).
5. **Execution Node:** Playwright executes the action and returns the updated state.
6. **Completion Node:** Task completes when target state is reached or explicit completion output is generated.

---

## 5. Step-by-Step Execution Plan for Development

### Phase 1: Project Setup & Monorepo / Services Architecture
* Set up Next.js 15 application with Tailwind CSS and Shadcn UI.
* Set up FastAPI backend service with Playwright and Python virtual environment.
* Configure database connection (PostgreSQL / Supabase).

### Phase 2: Core Browser Agent Engine (Python)
* Implement Playwright browser lifecycle manager (Headless / Headed mode toggle).
* Build DOM selector extractor that converts page interactive elements into annotated structural trees (or bounding box coordinates for Vision models).
* Build the LangGraph State Graph with nodes: `Plan`, `Act`, `Observe`, `Evaluate`.

### Phase 3: Real-time Communication Bridge
* Create WebSocket / SSE endpoints in FastAPI for streaming:
  * Screencast frames (JPEG/Base64).
  * Agent logs and thought process.
  * System status updates.
* Connect Next.js UI to WebSocket to render live agent stream and dynamic step timeline.

### Phase 3b: LLM Observability
* Enable **LangSmith** tracing for all LangGraph nodes and LLM calls (environment-based, no custom metrics server in v1).
* Verify each demo task appears as a trace (steps, inputs/outputs, latency).

### Phase 3c: Marketing Landing + App Shell
* Build public **landing page** at `/` (Tailwind + Shadcn).
* Build agent **dashboard** at `/app` with prompt UI and SSE timeline.

### Phase 4: Artifact Generation & Human-in-the-Loop
* Implement artifact exporter (CSV, JSON, Markdown summaries).
* Implement HITL pause/resume logic when manual intervention is required.

### Phase 5: UI Polish & Final Integration
* Add Task History view with historical execution steps and screenshots.
* Add API Key & LLM Provider settings drawer.
* Comprehensive testing against the **curated sources in §8** (search → list → detail → link extraction).

---

## 6. LLM Observability (Monitoring)

### 6.1 Tool choice: LangSmith (v1)

| Criterion | LangSmith | Langfuse |
|-----------|-----------|----------|
| LangGraph / LangChain integration | Native tracing via env vars; minimal code | Requires `CallbackHandler` wiring in graph/runner |
| Setup time for this repo | **Lowest** — enable tracing before compiling the graph | Low–medium — extra dependency + handler on each invoke |
| Best for | Teams already on LangChain stack | Self-hosting, multi-framework shops |

**Decision:** Use **LangSmith** for v1. It is the simplest path for LangGraph: set `LANGSMITH_TRACING=true`, `LANGSMITH_API_KEY`, and `LANGSMITH_PROJECT` (see [LangSmith docs](https://docs.smith.langchain.com/)). Langfuse remains an acceptable future swap if self-hosted observability is required.

### 6.2 What to trace

* Full graph runs (`task_id` as metadata / tags).
* Per-node: `plan`, `observe`, `act`, `evaluate`, `complete`.
* LLM inputs/outputs (redact secrets in production).

### 6.3 Recording note

Debugging and trace inspection happen **off-camera** before recording each chapter. On-camera: enable tracing, run a known-good prompt, briefly show the LangSmith UI with a completed trace.

---

## 7. Product Scope: Recommendations & Links Only

The product is a **display and discovery layer**, not a transactional shopping or booking engine.

| In scope | Out of scope |
|----------|----------------|
| Search, browse, filter, and read public pages on allowed sources | Shopping cart, checkout, payments, or placing orders |
| Summarize findings (title, price where visible, short blurb, specs) | Account creation or storing user credentials |
| Return **canonical URLs** to products, articles, flights, hotels, reviews | Guaranteeing prices, availability, or bypassing site protections |
| Export structured artifacts (JSON, CSV, Markdown) with links | Crawling the open web beyond the allowlisted domains |

**Typical output shape:** 3–5 (or user-specified N) items, each with at least `title`, `summary` (optional fields: `price`, `image_url`, `source_site`), and **`url`**.

---

## 8. Curated Domain Coverage & Source Allowlist

The agent is intentionally **not** a general-purpose internet crawler. Workflows are limited to the domains below, with **two primary sources per domain** (plus optional alternates where noted).

### 8.1 Coverage domains

| Priority | Domain | User intent | Final deliverable |
|----------|--------|-------------|-------------------|
| Core | **General marketplace / product comparison** | "Best options under $X" | Items + price/title when shown + **product links** |
| Core | **Consumer electronics & digital goods** | Laptops, phones, headphones, components | Short specs + **product links** |
| Core | **Fashion & apparel** | Shoes, outerwear, style search | Title/price when shown + **product links** |
| Core | **News & current events** | Topic of the day (tech, economy, etc.) | Headline + one-line summary + **article links** |
| Core | **Knowledge & reference** | "What is X?", brand/product history | Summary + **reference links** |
| Extended | **Travel (information only)** | Cheaper flights/hotels, destination ideas | Options + **links on source site** (no booking in-app) |
| Extended | **Entertainment** | Movies, series, games | Rating + one-line note + **links** |
| Extended | **Expert reviews & rankings** | "Best TV 2026", buying guides | Synthesis + **links to reviews** |

**MVP (Phases 1–5):** Core five domains. **Post-MVP / demo extras:** Travel, Entertainment, Expert reviews.

### 8.2 Two sources per domain

| Domain | Primary source | Secondary source |
|--------|----------------|------------------|
| General marketplace | [Amazon](https://www.amazon.com) | [eBay](https://www.ebay.com) |
| Electronics & digital | [Best Buy](https://www.bestbuy.com) | [Newegg](https://www.newegg.com) |
| Fashion & apparel | [Nike](https://www.nike.com) | [ASOS](https://www.asos.com) |
| News | [BBC News](https://www.bbc.com/news) | [Reuters](https://www.reuters.com) |
| Knowledge & reference | [Wikipedia](https://www.wikipedia.org) | [Britannica](https://www.britannica.com) |
| Travel (info + links) | [Google Flights](https://www.google.com/travel/flights) | [Booking.com](https://www.booking.com) |
| Entertainment | [IMDb](https://www.imdb.com) | [Rotten Tomatoes](https://www.rottentomatoes.com) |
| Expert reviews | [Wirecutter](https://www.nytimes.com/wirecutter/) | [RTINGS](https://www.rtings.com) |

**Optional alternates (same domain, swap in demos if needed):**

* Fashion: [Zara](https://www.zara.com), [Farfetch](https://www.farfetch.com)
* News (tech angle): [TechCrunch](https://techcrunch.com)
* Reference (official product pages): brand sites such as [Apple](https://www.apple.com), [Samsung](https://www.samsung.com)

### 8.3 Allowlist at a glance

```
Knowledge     → Wikipedia + Britannica
News          → BBC News + Reuters
Marketplace   → Amazon + eBay
Electronics   → Best Buy + Newegg
Fashion       → Nike + ASOS
Travel        → Google Flights + Booking.com
Entertainment → IMDb + Rotten Tomatoes
Reviews       → Wirecutter + RTINGS
```

Implementation note: enforce allowlist in the agent (URL host check before `navigate`) and in the UI (source picker / prompt hints).

### 8.4 Example tasks per domain (for testing & video demos)

| Domain | Example prompt |
|--------|------------------|
| Knowledge | "Short history of brand X; five facts in a table with Wikipedia (and Britannica if useful) links." |
| News | "Three articles today about AI; headline + one-line summary + links (BBC and Reuters)." |
| Electronics | "Laptops under $800; compare three options from Best Buy and Newegg with links." |
| Marketplace | "Wireless earbuds under $50; top three from Amazon and eBay with links." |
| Fashion | "Five women's running shoes; cheapest first on Nike and ASOS with links." |
| Travel | "NYC to London next Friday; show a few flight options with Google Flights links (no purchase)." |
| Entertainment | "Top-rated sci-fi films this year on IMDb and Rotten Tomatoes with links." |
| Reviews | "Best 55-inch TV according to Wirecutter and RTINGS; summary + review links." |

### 8.5 Branding anchors for demos

High-recognition names to showcase breadth in recordings: **Amazon**, **Wikipedia**, **BBC News**, **Google Flights**, **Nike/ASOS**. Pair with **Britannica**, **Wirecutter**, and **RTINGS** to show news + knowledge + expert review—not marketplace-only behavior.

---

## 9. Guidelines for Cursor AI (Prompt Rules)

**Documentation and product language:** All repository documentation, user-facing UI strings, code comments, and commit messages must be written in **English only**.

When generating code for this repository:
1. **Type Safety:** Always enforce full TypeScript types for Frontend and strict `Pydantic` models for Python Backend.
2. **Async Execution:** Use `async/await` pattern extensively in Python FastAPI and Playwright. Avoid blocking synchronous code.
3. **Modular Code Structure:** Keep LangGraph agent tools, Playwright automation functions, and API endpoints loosely coupled in separate modules.
4. **Error Handling:** Gracefully handle browser navigation timeouts, missing DOM selectors, and LLM rate-limit errors with automatic fallback/retry logic.
5. **Allowlist:** Only navigate to hosts defined in §8.2 unless the user explicitly extends the allowlist in settings (future feature). See §8.2–§8.3.
6. **No checkout:** Never implement cart, payment, or order-completion flows; terminal actions are structured results plus outbound links.
7. **Observability:** Enable LangSmith tracing for LangGraph; tag runs with `task_id`. Do not build a custom metrics stack in v1.
8. **Frontend routes:** Landing at `/`, agent UI at `/app`, history at `/app/history` (or `/history` with shared layout).