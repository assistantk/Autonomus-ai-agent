# Autonomous AI Web Browser & Task Agent

Autonomous research agent: natural-language prompts, curated allowlisted sites, structured **recommendations and links** (no checkout).

## Documentation

| Document | Description |
|----------|-------------|
| [ai_browser_agent_specification.md](./ai_browser_agent_specification.md) | Product and architecture (PRD) |
| [youtube_implementation_chapters.md](./youtube_implementation_chapters.md) | 12-hour video chapter index |
| [docs/WORKFLOW.md](./docs/WORKFLOW.md) | Git branches and per-chapter docs |
| [docs/chapters/](./docs/chapters/) | Chapter-by-chapter build and recording guides |

## Repository layout

```text
apps/web/           Next.js frontend (landing + dashboard in later chapters)
services/agent/     FastAPI agent API
config/             Shared configuration (allowlist, etc.)
docs/               Workflow and chapter documentation
```

## Quick start (Chapter 1)

### Agent API

```bash
cd services/agent
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
uvicorn app.main:app --reload --port 8000
```

Check: `curl http://localhost:8000/health` → `{"status":"ok"}`

### Web app

```bash
cd apps/web
npm install
npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

## License

TBD
