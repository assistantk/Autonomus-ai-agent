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

## Recording checklist (Chapter 15)

For video montage, prefer one rehearsed prompt per core domain from `youtube_implementation_chapters.md` Chapter 15, then add Extended domains (travel, entertainment, reviews) from the tables above.
