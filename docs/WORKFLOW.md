# Development and Recording Workflow

This repository is built **one YouTube chapter at a time**. Each chapter has its own Git branch and its own English documentation file under `docs/chapters/`.

## Branches

| Rule | Detail |
|------|--------|
| **`main`** | Always contains the latest **merged** project state. |
| **Chapter branches** | Named `chapter/NN-short-slug` (e.g. `chapter/01-monorepo-and-dev-environment`). |
| **Branch from** | Always create a chapter branch from **current `main`**. |
| **After a chapter** | Merge the chapter branch into `main` with a merge commit (`--no-ff`). |
| **Keep branches** | Do **not** delete chapter branches after merge. |
| **Last chapter** | No extra merge step beyond the usual chapter merge into `main`. |

## Documentation

| File | Purpose |
|------|---------|
| `ai_browser_agent_specification.md` | Product and architecture (PRD). |
| `youtube_implementation_chapters.md` | Chapter index, timing, demo checkpoints. |
| `docs/chapters/chapter-NN-*.md` | **Per-chapter build order**, file-by-file explanations, and recording notes. |
| `docs/test-prompts.md` | **QA prompts** — two test questions per workflow tool for `/app`. |

- All documentation is **English only**.
- Do **not** merge chapter docs into a single file; keep one `.md` per chapter permanently.
- Update the chapter doc **as each file is created** (build order + purpose).

## Implementation vs recording

1. Implement on the chapter branch following `docs/chapters/chapter-NN-*.md`.
2. Pass the demo checkpoint from `youtube_implementation_chapters.md`.
3. Merge into `main`.
4. Record the video later by following the same chapter doc in order.

## Chapter index

| Ch. | Branch | Doc |
|-----|--------|-----|
| 0 | (on `main`) | `docs/chapters/chapter-00-intro-and-roadmap.md` |
| 1 | `chapter/01-monorepo-and-dev-environment` | `docs/chapters/chapter-01-monorepo-and-dev-environment.md` |
| 2 | `chapter/02-fastapi-playwright-smoke` | `docs/chapters/chapter-02-fastapi-playwright-smoke.md` |
| 3 | `chapter/03-page-observation` | `docs/chapters/chapter-03-page-observation.md` |
| 4 | `chapter/04-action-schema-and-llm` | `docs/chapters/chapter-04-action-schema-and-llm.md` |
| 5 | `chapter/05-simple-loop` | `docs/chapters/chapter-05-simple-loop.md` |
| 6 | `chapter/06-langgraph` | `docs/chapters/chapter-06-langgraph.md` |
| 7 | `chapter/07-allowlist-and-domains` | `docs/chapters/chapter-07-allowlist-and-domains.md` |
| 8 | `chapter/08-recommendation-item-output` | `docs/chapters/chapter-08-recommendation-item-output.md` |
| 9 | `chapter/09-langsmith-monitoring` | `docs/chapters/chapter-09-langsmith-monitoring.md` |
| 10 | `chapter/10-sse-stream` | `docs/chapters/chapter-10-sse-stream.md` |
| 11 | `chapter/11-marketing-landing` | `docs/chapters/chapter-11-marketing-landing.md` |
| 12 | `chapter/12-agent-dashboard` | `docs/chapters/chapter-12-agent-dashboard.md` |
| 13 | `chapter/13-history-sqlite` | `docs/chapters/chapter-13-history-sqlite.md` |
| 14 | `chapter/14-artifacts-hitl` | `docs/chapters/chapter-14-artifacts-hitl.md` |
| 15 | `chapter/15-core-domain-demos` | `docs/chapters/chapter-15-core-domain-demos.md` |
| 16 | `chapter/16-ui-polish-settings` | `docs/chapters/chapter-16-ui-polish-settings.md` |
| 17 | `chapter/17-extended-domains-montage` | `docs/chapters/chapter-17-extended-domains-montage.md` |
| 18 | `chapter/18-wrap-up-ship` | `docs/chapters/chapter-18-wrap-up-ship.md` |

See `youtube_implementation_chapters.md` for the full list (Chapters 0–18).
