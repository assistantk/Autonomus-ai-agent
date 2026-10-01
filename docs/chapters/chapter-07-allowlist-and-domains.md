# Chapter 7 — Allowlist and Domain Routing

| Field | Value |
|-------|--------|
| **Video slot** | 30 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/07-allowlist-and-domains` |
| **Demo checkpoint** | `GET /debug/check-url?url=https://example.com` → 403; Wikipedia task stays on allowlisted hosts |

## Overview

Chapter 7 hardens **where the agent may browse**:

1. **Full PRD §8.2 host list** in `config/allowed_hosts.yaml`.
2. **Subdomain matching** — `en.wikipedia.org` matches entry `wikipedia.org`.
3. **Post-navigation enforcement** — after `navigate` and `click`, current URL must remain allowlisted.
4. **Pre-click check** — if a link href points off-list, click is rejected before navigation.
5. **Domain router** — optional start URL hints from prompt keywords.

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `config/allowed_hosts.yaml` | Expand all core + extended hosts |
| 2 | `services/agent/app/security/allowlist.py` | Subdomain logic + `AllowlistViolationError` |
| 3 | `services/agent/app/browser/executor.py` | Pre/post URL checks on click/navigate |
| 4 | `services/agent/app/security/domain_router.py` | Create |
| 5 | `services/agent/app/api/routes/debug.py` | `check-url`, `allowlist`, `suggest-start-url` |
| 6 | `docs/chapters/chapter-07-allowlist-and-domains.md` | Create (this file) |

---

## Allowlist rules (on camera)

- **Exact or subdomain:** entry `amazon.com` allows `www.amazon.com`.
- **Not allowed:** `en.wiktionary.org` when only `wikipedia.org` / `wikimedia.org` are related — Wiktionary is a different registrable domain and remains blocked unless added.

---

## Debug endpoints

| Endpoint | Purpose |
|----------|---------|
| `GET /debug/check-url?url=...` | 403 if blocked |
| `GET /debug/allowlist` | Show loaded hosts |
| `GET /debug/suggest-start-url?prompt=...` | Keyword → suggested `start_url` |

---

## Demo checkpoint

```bash
# Blocked
curl -s "http://localhost:8000/debug/check-url?url=https://example.com"
# expect 403

# Allowed
curl -s "http://localhost:8000/debug/check-url?url=https://en.wikipedia.org/wiki/Python"

# Hint
curl -s "http://localhost:8000/debug/suggest-start-url?prompt=Find%20news%20on%20BBC"
```

Re-run LangGraph task from Chapter 6; agent should not remain on `wiktionary.org` if it clicks an external link (click blocked or error recorded).

## Next chapter

**Chapter 8 — RecommendationItem** structured final output.
