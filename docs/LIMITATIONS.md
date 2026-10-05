# Known limitations

This agent is a **research assistant**, not a shopping or booking bot. Set expectations for demos and production pilots.

## Human-in-the-loop

- **CAPTCHA**, **two-factor login**, and **paywalls** may stop automation.
- The run can enter **paused** (`need_human`); complete the step in the browser, then **Continue search**.
- Resume reopens the last URL in a **new** browser session (MVP) — not the same tab you used manually.

## Prompt guardrail (LangGraph)

- The first node in the agent graph is **`guardrail`** — it runs before Playwright opens a page and before plan/LLM steps.
- Heuristic only (no extra LLM call): chitchat like “hello” or “سلام چطوری” ends the run with `status: error` and no token spend on browsing.
- Not a safety filter for abuse; ambiguous prompts may still pass or fail incorrectly.

## LLM and rate limits

- **Groq** (and other providers) enforce **requests per minute** and **tokens per day**.
- Heavy testing can hit **429** errors; wait or retry the next day. The UI surfaces a friendly message when quota is exhausted.
- Model output can be wrong or shallow; always **verify links** before sharing or buying.

## Web and data accuracy

- **Prices, availability, and headlines** change constantly; extracted numbers may be stale or missing.
- Sites redesign often; selectors and search boxes can break until the agent loop adapts.
- **JavaScript-heavy** pages may not expose everything in the text snapshot the model sees.

## Policy and allowlist

- Only **allowlisted hosts** in `config/allowed_hosts.yaml` may be opened. Other URLs are blocked by design.
- You must respect each site’s **Terms of Service** and robots rules. This project does not bypass access controls.
- The agent **never** completes checkout, payment, or binding reservations — **links only**.

## Operations

- **Headless vs visible** browser affects CPU/RAM; long montage recording may need fewer parallel apps.
- SQLite history is **local** to the agent process; backup `data/agent_tasks.db` if you care about past runs.
- Runtime settings (max steps, headless) reset when the API process restarts unless set again in env or UI.

## Not supported (by design)

- Arbitrary open-web browsing
- Credential storage or auto-login
- Guaranteed N results per prompt
- Legal/compliance review of third-party content
