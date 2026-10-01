"use client";

import { useCallback, useState } from "react";

import { AgentTimeline } from "@/components/app/AgentTimeline";
import { ResultsList } from "@/components/app/ResultsList";
import { ScreenshotPanel } from "@/components/app/ScreenshotPanel";
import { suggestStartUrl } from "@/lib/agent-api";
import { getAgentBaseUrl } from "@/lib/agent-config";
import { useAgentRun } from "@/hooks/useAgentRun";

const DEFAULT_START_URL = "https://en.wikipedia.org/wiki/Python";

export function AgentDashboard() {
  const [prompt, setPrompt] = useState(
    "Open the Python programming language article and mark the task done when you are there.",
  );
  const [startUrl, setStartUrl] = useState(DEFAULT_START_URL);
  const [maxSteps, setMaxSteps] = useState(8);
  const [hint, setHint] = useState<string | null>(null);
  const [suggestLoading, setSuggestLoading] = useState(false);

  const { phase, taskId, timeline, screenshot, items, runError, result, startRun, reset, stopWatching } =
    useAgentRun();

  const isBusy = phase === "starting" || phase === "running";

  const onSuggestUrl = useCallback(async () => {
    if (!prompt.trim()) {
      return;
    }
    setSuggestLoading(true);
    setHint(null);
    try {
      const data = await suggestStartUrl(prompt.trim());
      if (data.suggestion) {
        setStartUrl(data.suggestion.start_url);
        setHint(
          `${data.suggestion.label} (keywords: ${data.suggestion.matched_keywords.join(", ")})`,
        );
      } else {
        setHint("No keyword match — keep your current start URL or pick an allowlisted link.");
      }
    } catch {
      setHint("Could not reach suggest API. Is the agent running on port 8000?");
    } finally {
      setSuggestLoading(false);
    }
  }, [prompt]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !startUrl.trim() || isBusy) {
      return;
    }
    void startRun(prompt.trim(), startUrl.trim(), maxSteps);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Workspace</p>
          <h1 className="font-display text-3xl tracking-tight text-zinc-900">Agent dashboard</h1>
          <p className="mt-1 text-sm text-zinc-600">
            API: <span className="font-mono text-xs">{getAgentBaseUrl()}</span>
            {taskId && (
              <>
                {" "}
                · task <span className="font-mono text-xs">{taskId.slice(0, 8)}…</span>
              </>
            )}
          </p>
        </div>
        <span
          className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
            phase === "running"
              ? "bg-cyan-100 text-cyan-800"
              : phase === "completed"
                ? "bg-emerald-100 text-emerald-800"
                : phase === "failed"
                  ? "bg-red-100 text-red-800"
                  : "bg-zinc-200 text-zinc-700"
          }`}
        >
          {phase}
        </span>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <label htmlFor="prompt" className="text-sm font-medium text-zinc-800">
            Prompt
          </label>
          <textarea
            id="prompt"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="mt-1.5 w-full resize-y rounded-xl border border-zinc-300 px-3 py-2.5 text-sm leading-relaxed outline-none ring-violet-500/0 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
            placeholder="What should the agent research on allowlisted sites?"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <label htmlFor="start_url" className="text-sm font-medium text-zinc-800">
              Start URL (allowlisted)
            </label>
            <input
              id="start_url"
              type="url"
              required
              value={startUrl}
              onChange={(e) => setStartUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
            />
            {hint && <p className="mt-2 text-xs text-violet-700">{hint}</p>}
          </div>
          <div className="flex flex-col justify-end gap-2 sm:w-36">
            <label htmlFor="max_steps" className="text-sm font-medium text-zinc-800">
              Max steps
            </label>
            <input
              id="max_steps"
              type="number"
              min={1}
              max={50}
              value={maxSteps}
              onChange={(e) => setMaxSteps(Number(e.target.value) || 8)}
              className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={isBusy}
            className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? "Running…" : "Run agent"}
          </button>
          <button
            type="button"
            onClick={() => void onSuggestUrl()}
            disabled={suggestLoading || isBusy}
            className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
          >
            {suggestLoading ? "Suggesting…" : "Suggest start URL"}
          </button>
          {isBusy && (
            <button
              type="button"
              onClick={stopWatching}
              className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
            >
              Stop stream
            </button>
          )}
          {(phase === "completed" || phase === "failed") && (
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
            >
              Clear
            </button>
          )}
        </div>
        {runError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {runError}
          </p>
        )}
      </form>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold text-zinc-900">Live timeline</h2>
          <p className="mb-3 text-sm text-zinc-500">SSE: status, thought, action, error</p>
          <AgentTimeline entries={timeline} />
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-900">Browser view</h2>
          <p className="mb-3 text-sm text-zinc-500">Updates after each observe / execute step</p>
          <ScreenshotPanel frame={screenshot} />
        </section>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-zinc-900">Recommendations</h2>
        <p className="mb-3 text-sm text-zinc-500">Outbound links only — open in a new tab</p>
        <ResultsList items={items} result={result} />
      </section>
    </div>
  );
}
