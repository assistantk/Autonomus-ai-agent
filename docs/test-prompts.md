# Workflow test prompts

Use these prompts on **`/app`** to smoke-test every workflow tool. Copy one prompt, select the matching **Category** in the sidebar, then **Start search**.

All prompts assume **links only** — no cart, checkout, or booking.

## How to run a test

1. Start the agent: `cd services/agent && uvicorn app.main:app --reload --port 8000`
2. Start the web app: `cd apps/web && npm run dev` (with `NEXT_PUBLIC_AGENT_URL=http://localhost:8000` in `.env.local`)
3. Open [http://localhost:3000/app](http://localhost:3000/app)
4. Pick the category below, paste a prompt, click **Start search**
5. Confirm: progress updates, live preview, and **Your links** (or a clear user-friendly error)

## Articles & books (`knowledge`)

Sources: Wikipedia, Britannica

| # | Prompt |
|---|--------|
| 1 | List well-known books about the JavaScript programming language. |
| 2 | What is the OSD German language certificate? Suggest reference books and articles. |

## News & headlines (`news`)

Sources: BBC News, Reuters

| # | Prompt |
|---|--------|
| 1 | Summarize today's top technology headlines with links. |
| 2 | What are the main world news stories right now? One line each plus article links. |

## Products & marketplace (`marketplace`)

Sources: Amazon, eBay

| # | Prompt |
|---|--------|
| 1 | Find wireless noise-cancelling headphones under $150 — product links only. |
| 2 | Best Android phones under $700 with links to listings. |

## Consumer electronics (`electronics`)

Sources: Best Buy, Newegg

| # | Prompt |
|---|--------|
| 1 | Find 16-inch laptops with 32GB RAM under $2000. |
| 2 | Mid-range gaming monitors around 27 inches under $400 — links only. |

## Fashion & apparel (`fashion`)

Sources: Nike, ASOS

| # | Prompt |
|---|--------|
| 1 | Men's running shoes size 10 under $120 — links only. |
| 2 | Lightweight waterproof jackets for hiking under $200. |

## Travel — info only (`travel`)

Sources: Google Flights, Booking.com

| # | Prompt |
|---|--------|
| 1 | Round-trip flight ideas from New York to London next month (links only, no booking). |
| 2 | Compare hotel options in Barcelona for a week in June — info and links only. |

## Movies & shows (`entertainment`)

Sources: IMDb, Rotten Tomatoes

| # | Prompt |
|---|--------|
| 1 | Highly rated sci-fi TV series from the last five years with IMDb links. |
| 2 | Best-reviewed animated films for families — links to info pages. |

## Expert reviews (`reviews`)

Sources: Wirecutter, RTINGS

| # | Prompt |
|---|--------|
| 1 | Best noise-cancelling headphones according to expert reviews — roundup links. |
| 2 | Top budget robot vacuums from professional buying guides. |

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Phone or product query with **Articles & books** | Use **Products & marketplace** or **Consumer electronics**. |
| Groq rate limit after many runs | Wait a minute; prompts are tuned for fewer LLM steps but each run still calls the API. |
| Empty links, “couldn’t finish” | Shorten the question; retry; check agent logs and allowlist in `config/allowed_hosts.yaml`. |

## Chapter 15 montage (PRD core — five domains)

Use these **on recording day** with `HEADLESS=false` and `AGENT_MAX_STEPS=25` in the agent `.env`. Full checklist: `docs/chapters/chapter-15-core-domain-demos.md`.

| Order | Category (`workflow id`) | Prompt |
|-------|--------------------------|--------|
| 1 | Articles & books (`knowledge`) | Give five short facts about Nikola Tesla and link to Wikipedia or Britannica articles for each. |
| 2 | News & headlines (`news`) | List three AI-related headlines from today with one line each and links to BBC or Reuters articles. |
| 3 | Consumer electronics (`electronics`) | Find laptops under $800 on Best Buy or Newegg — product links only. |
| 4 | Products & marketplace (`marketplace`) | Find wireless earbuds under $50 on Amazon or eBay — links only, no checkout. |
| 5 | Fashion & apparel (`fashion`) | Suggest five women's running shoes with links on Nike or ASOS. |

## Chapter 17 montage (Extended — three domains)

Rehearse on recording day after Chapter 15 core runs. Use Run settings: **Show browser window**, **Max steps** 25. Details: `docs/chapters/chapter-17-extended-domains-montage.md`.

| Order | Category (`workflow id`) | Prompt |
|-------|--------------------------|--------|
| 1 | Travel (`travel`) | Round-trip flight ideas from New York to London next month — links only, no booking. |
| 2 | Movies & shows (`entertainment`) | Find three highly rated sci-fi films from the last ten years with IMDb or Rotten Tomatoes links. |
| 3 | Expert reviews (`reviews`) | Best mid-range 55-inch TVs according to Wirecutter or RTINGS — roundup links only. |

Hotel prompts (e.g. Barcelona in June) start on **Booking.com** automatically; flight prompts start on **Google Flights**.
