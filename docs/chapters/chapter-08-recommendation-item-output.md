# Chapter 8 — RecommendationItem Output

| Field | Value |
|-------|--------|
| **Video slot** | 35 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/08-recommendation-item-output` |
| **Demo checkpoint** | Task `result.items` has 1–5 entries with valid allowlisted `url` |

## Overview

Chapter 8 adds the **product output contract** (PRD §7):

- `RecommendationItem`: `title`, `url`, optional `summary`, `price`, `image_url`, `source_site`
- LLM **extract** step when status is `done`
- Every `url` validated against the allowlist
- `RunSyncResponse` extended with `items`, `sources_used`, `steps_count`

LangGraph path: `terminal` → **`extract`** → `complete`.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `services/agent/app/schemas/recommendation.py` | Create |
| 2 | `services/agent/app/llm/extract.py` | Create |
| 3 | `services/agent/app/runner/results.py` | Create |
| 4 | `services/agent/app/agent/nodes.py` | Add `extract_node` |
| 5 | `services/agent/app/agent/graph.py` | Wire extract node |
| 6 | `services/agent/app/agent/state.py` | Add `items`, `sources_used` |
| 7 | `services/agent/app/schemas/tasks.py` | Extend `RunSyncResponse` |
| 8 | `services/agent/app/runner/langgraph_runner.py` | Use `build_run_response` |
| 9 | `services/agent/app/runner/simple_loop.py` | Extract on `done` |
| 10 | `docs/chapters/chapter-08-recommendation-item-output.md` | Create (this file) |

---

## Demo checkpoint

```bash
TASK=$(curl -s -X POST http://localhost:8000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Go to the Python programming language article on Wikipedia",
    "start_url": "https://en.wikipedia.org/wiki/Python",
    "max_steps": 7
  }' | python3 -c "import sys,json; print(json.load(sys.stdin)['task_id'])")

# poll until completed, then:
curl -s "http://localhost:8000/tasks/$TASK" | python3 -c "
import sys,json
d=json.load(sys.stdin)['result']
print('items', len(d['items']))
for i in d['items']:
    print(i['title'], i['url'])
"
```

## Next chapter

**Chapter 9 — LangSmith** tracing.
