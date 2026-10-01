# Agent service (FastAPI)

Python API for browser automation and the LangGraph agent (added in later chapters).

## Setup

```bash
cd services/agent
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e .
playwright install chromium
cp ../../.env.example .env   # add GROQ_API_KEY for Chapter 4+
```

## Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Verify

- Health: [http://localhost:8000/health](http://localhost:8000/health)
- OpenAPI: [http://localhost:8000/docs](http://localhost:8000/docs)
- Smoke navigate (allowlisted URL):
  ```bash
  curl -s -X POST http://localhost:8000/debug/navigate \
    -H "Content-Type: application/json" \
    -d '{"url":"https://en.wikipedia.org/wiki/Python"}'
  ```
- Page snapshot (observe):
  ```bash
  curl -s "http://localhost:8000/debug/snapshot?url=https://en.wikipedia.org/wiki/Python&persist=true" \
    | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['element_count']); print(d['screenshot_path'])"
  ```
- One LLM step (requires `GROQ_API_KEY`):
  ```bash
  curl -s -X POST http://localhost:8000/debug/one-step \
    -H "Content-Type: application/json" \
    -d '{"prompt":"Search for Python on Wikipedia","url":"https://en.wikipedia.org/wiki/Python","execute":false}' \
    | python3 -m json.tool
  ```
