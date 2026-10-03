# Chapter 11 — Marketing Landing Page

| Field | Value |
|-------|--------|
| **Video slot** | 45 minutes (`youtube_implementation_chapters.md`) |
| **Git branch** | `chapter/11-marketing-landing` |
| **Demo checkpoint** | Scroll `/` → **Open app** → `/app` stub loads |

## Overview

Chapter 11 delivers the public **marketing landing page** (PRD §2.2):

- Hero: *Research the web, get links, no checkout*
- How it works (prompt → agent → recommendations)
- Curated **five core** source domains + “And more”
- Trust: allowlist, no cart, HITL for CAPTCHA
- Shared **`SiteHeader`**: Home | App | History
- CTA → `/app` (stub until Chapter 12)

Tailwind-only layout (no Shadcn install in this chapter).

## File build order

| # | Path | Action |
|---|------|--------|
| 1 | `apps/web/lib/sources.ts` | Core domain copy from PRD §8.3 |
| 2 | `apps/web/components/SiteHeader.tsx` | Create |
| 3 | `apps/web/components/SiteFooter.tsx` | Create |
| 4 | `apps/web/app/page.tsx` | Replace placeholder with landing |
| 5 | `apps/web/app/app/page.tsx` | Stub workspace (Chapter 12) |
| 6 | `apps/web/app/history/page.tsx` | Stub history (Chapter 13) |
| 7 | `apps/web/app/layout.tsx` | Site metadata |
| 8 | `docs/chapters/chapter-11-marketing-landing.md` | Create (this file) |

---

## Demo checkpoint

```bash
cd apps/web && npm run dev
```

Open [http://localhost:3000](http://localhost:3000):

1. Scroll hero, steps, source grid, trust section.
2. Click **Open app** → [http://localhost:3000/app](http://localhost:3000/app).
3. Header links: **Home**, **App**, **History**.

## Next chapter

**Chapter 12 — Agent dashboard** at `/app` with SSE-backed UI.
