/** User-facing copy for the research workspace (plain language, no jargon). */

export const workspace = {
  title: "Research assistant",
  subtitle: "Pick what you need, ask a question, and we’ll browse trusted sites for you.",
  questionLabel: "What should we look for?",
  questionPlaceholder: "For example: best books to learn JavaScript, or headphones under $150…",
  runButton: "Start search",
  runningButton: "Searching…",
  newRun: "Start over",
  stopSearch: "Stop search",
  continueSearch: "Continue search",
  exportLabel: "Download results",
  toolsTitle: "Category",
  toolsHint: "Where we usually search",
  previewTitle: "Live preview",
  previewHint: "Pages open here as we search — you stay in control.",
  previewEmptyTitle: "Nothing playing yet",
  previewEmptyBody: "Press Start search and you’ll see the page here in real time.",
  resultsTitle: "Your links",
  resultsHint: "Tap a link to open it in a new tab. We never check out or pay for you.",
  resultsEmpty: "Links will show up here when the search finishes.",
  footer: "Trusted sites only · We pause if a sign-in or verification is needed",
  sourcesPrefix: "We may use",
} as const;

export const settingsCopy = {
  title: "Run settings",
  hint: "Applies to the next search on this machine.",
  loading: "Loading settings…",
  saving: "Saving…",
  maxStepsLabel: "Max steps",
  maxStepsHint: "1–50 browser actions per search. Use 25 for longer demos.",
  showBrowserLabel: "Show browser window",
  showBrowserHint: "Off = headless (faster). On = visible in live preview.",
  keysNote: "API keys (Groq, LangSmith) stay in server .env — not editable here.",
} as const;

export const runPhase = {
  idle: "Ready",
  starting: "Getting ready",
  running: "Searching",
  completed: "Finished",
  failed: "Couldn’t finish",
  cancelled: "Stopped",
  paused: "Needs you",
} as const;

export const runStage = {
  idle: "Ready when you are",
  idleHint: "Choose a category and ask your question above.",
  starting: "Connecting…",
  queued: "Opening a fresh browser tab…",
  firstPage: "Loading the first page…",
  navigate: "Opening a helpful page…",
  click: "Reading what’s on the page…",
  scroll: "Looking for good links…",
  type: "Typing your search…",
  wait: "Waiting for the page…",
  gather: "Putting your link list together…",
  working: "Still searching…",
  done: "All set — check your links below",
  failed: "Something went wrong — try again or rephrase your question",
  stopping: "Stopping search…",
  cancelled: "Search stopped",
  paused: "Waiting for you — finish sign-in or CAPTCHA, then continue",
} as const;

export const alerts = {
  groqKeyMissing:
    "GROQ_API_KEY is not configured. Please add your Groq API key to services/agent/.env to enable searching.",
  partialTitle: "Here’s what we found so far",
  partialDefault:
    "We stopped early but saved useful links from the last page. You can run again for more.",
  failedTitle: "Search didn’t complete",
  failedDefault:
    "We couldn’t find solid links this time. Try a shorter question or pick a different category.",
  stoppedTitle: "Search stopped",
  stoppedDefault: "You stopped this search. Start again whenever you’re ready.",
  needHuman:
    "This site needs you for a moment (sign-in or verification). Complete it in the browser, then try again.",
  networkError: "We lost connection to the server. Check that the app is running and try again.",
  unknownError: "Something unexpected happened. Please try once more.",
  notASearch:
    "That looks like chat, not a search. Ask what to find — for example: headphones under $50 with links.",
} as const;

export const resultMessages = {
  done: "Here are the links we picked for you.",
  needHuman: alerts.needHuman,
} as const;

/** Turn backend/API text into something readable; fall back when empty. */
export function humanizeRunMessage(raw: string | null | undefined, fallback: string): string {
  if (!raw?.trim()) {
    return fallback;
  }
  const lower = raw.toLowerCase();
  if (
    lower.includes("groq_api_key") ||
    lower.includes("groq api key") ||
    lower.includes("api key is not configured") ||
    lower.includes("api_key is not configured")
  ) {
    return alerts.groqKeyMissing;
  }
  if (lower.includes("prompt_not_actionable") || lower.includes("not a search request")) {
    return alerts.notASearch;
  }
  if (lower.includes("pulling links") || lower.includes("last page")) {
    return alerts.partialDefault;
  }
  if (lower.includes("stopped after") && lower.includes("step")) {
    return alerts.partialDefault;
  }
  if (lower.includes("allowlist") || lower.includes("blocked url")) {
    return "That link isn’t on our trusted list, so we skipped it.";
  }
  if (
    lower.includes("rate limit") ||
    lower.includes("429") ||
    lower.includes("rate_limit_exceeded")
  ) {
    if (lower.includes("tokens per day") || lower.includes("tpd")) {
      return "Daily AI quota is used up — try again in a few minutes or tomorrow.";
    }
    return "Too many requests at once — wait a minute and try again.";
  }
  if (lower.includes("structured output failed") && lower.includes("429")) {
    return "Daily AI quota is used up — try again in a few minutes or tomorrow.";
  }
  if (lower.includes("groq") || lower.includes("llm structured output failed")) {
    return "Our AI service is busy. Wait a moment and try again.";
  }
  if (lower.includes("tool_use") || lower.includes("tool choice")) {
    return "The AI hiccuped — please run your search again.";
  }
  if (lower.includes("need_human") || lower.includes("captcha") || lower.includes("login")) {
    return alerts.needHuman;
  }
  if (
    lower.includes("elementhandle.fill") ||
    lower.includes("not an <input>") ||
    lower.includes("element is not an")
  ) {
    return "We hit a snag with that site’s search box. Please try again or pick another category.";
  }
  if (lower.includes("timeout") || lower.includes("timed out")) {
    return "The page took too long to load. Try again in a moment.";
  }
  if (
    lower.includes("browser is not started") ||
    lower.includes("playwright chromium") ||
    lower.includes("cannot launch desktop chromium") ||
    lower.includes("browser automation")
  ) {
    return "Browser is not available in Vercel serverless mode. Host the agent in container mode on Render/Railway, or set BROWSER_WS_ENDPOINT in Vercel settings.";
  }
  if (lower.includes("execution context was destroyed") || lower.includes("context was destroyed")) {
    return "The page changed while we were working. Please run your search again.";
  }
  if (raw.length > 200) {
    return raw.slice(0, 200) + "…";
  }
  return raw;
}
