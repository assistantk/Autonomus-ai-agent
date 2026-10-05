# Autonomous AI Web Browser & Task Agent

Natural-language research on **curated, allowlisted** sites. The agent browses real pages and returns **recommendation links** — no cart, checkout, or payments.

| Surface   | URL                                                            |
| --------- | -------------------------------------------------------------- |
| Landing   | [http://localhost:3000](http://localhost:3000)                 |
| Workspace | [http://localhost:3000/app](http://localhost:3000/app)         |
| History   | [http://localhost:3000/history](http://localhost:3000/history) |
| Agent API | [http://localhost:8000/docs](http://localhost:8000/docs)       |

## Features

- **Workflow tools** — knowledge, news, marketplace, electronics, fashion, travel, entertainment, expert reviews
- **Live preview** — SSE stream with progress and screenshots
- **History** — SQLite-backed past runs
- **Export** — JSON, CSV, Markdown downloads per task
- **Human-in-the-loop** — pause on sign-in/CAPTCHA, resume when ready
- **Run settings** — max steps and headless/visible browser from `/app` (API keys stay in env)
- **LangSmith** — optional tracing for agent runs

## Prerequisites

- **Node.js 20+**
- **Python 3.11+**
- **Groq API key** ([console.groq.com](https://console.groq.com))
- **LangSmith** (optional, [smith.langchain.com](https://smith.langchain.com))

## Install

### 1. Agent API

```bash
cd services/agent
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -e .
playwright install chromium
cp ../../.env.example .env         # fill GROQ_API_KEY (and optional LangSmith)
uvicorn app.main:app --reload --port 8000
```

Health check:

```bash
curl -s http://localhost:8000/health | python3 -m json.tool
```

### 2. Web app

```bash
cd apps/web
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000/app](http://localhost:3000/app).

## Environment variables

Copy [`.env.example`](./.env.example) to `services/agent/.env`. The web app uses [`apps/web/.env.example`](./apps/web/.env.example) → `.env.local`.

| Variable                | Required   | Description                                         |
| ----------------------- | ---------- | --------------------------------------------------- |
| `GROQ_API_KEY`          | Yes        | LLM provider for planning and extraction            |
| `GROQ_MODEL`            | No         | Default `openai/gpt-oss-20b`                        |
| `AGENT_MAX_STEPS`       | No         | Default cap per run (UI can override at runtime)    |
| `HEADLESS`              | No         | `false` shows Chromium in live preview              |
| `DATABASE_PATH`         | No         | SQLite history file (default `data/agent_tasks.db`) |
| `LANGSMITH_TRACING`     | No         | `true` to send traces                               |
| `LANGSMITH_API_KEY`     | If tracing | LangSmith project key                               |
| `LANGSMITH_PROJECT`     | No         | Trace project name                                  |
| `NEXT_PUBLIC_AGENT_URL` | Web        | Agent base URL (default `http://localhost:8000`)    |

Secrets are **not** editable from the dashboard — only via env files.

## Allowlist

Navigation is restricted to hosts in [`config/allowed_hosts.yaml`](./config/allowed_hosts.yaml). Subdomains match (e.g. `en.wikipedia.org` → `wikipedia.org`). To add a site, edit the YAML and restart the agent.

Product coverage is defined in [PRD §8](./ai_browser_agent_specification.md).

## Test prompts

Smoke and recording scripts: [`docs/test-prompts.md`](./docs/test-prompts.md)
Chapter montages: [`docs/chapters/`](./docs/chapters/) (15 = core domains, 17 = extended).

## Limitations

See **[docs/LIMITATIONS.md](./docs/LIMITATIONS.md)** — CAPTCHA, login walls, rate limits, pricing accuracy, and site terms.

## Documentation map

| Document                                                                   | Purpose                          |
| -------------------------------------------------------------------------- | -------------------------------- |
| [ai_browser_agent_specification.md](./ai_browser_agent_specification.md)   | Product / architecture           |
| [youtube_implementation_chapters.md](./youtube_implementation_chapters.md) | Video chapter index              |
| [docs/WORKFLOW.md](./docs/WORKFLOW.md)                                     | Git branch workflow              |
| [docs/chapters/](./docs/chapters/)                                         | Per-chapter build and demo notes |
| [services/agent/README.md](./services/agent/README.md)                     | API debugging endpoints          |

## License

TBD
