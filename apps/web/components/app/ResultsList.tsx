"use client";

import type { RecommendationItem, RunResult } from "@/lib/agent-types";

type ResultsListProps = {
  items: RecommendationItem[];
  result: RunResult | null;
};

export function ResultsList({ items, result }: ResultsListProps) {
  if (!result && items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 px-4 py-6 text-center text-sm text-zinc-500">
        Recommendation links show up when the agent finishes successfully.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {result && (
        <p className="text-sm text-zinc-600">
          Run status:{" "}
          <span className="font-semibold text-zinc-900">{result.status}</span>
          {result.message ? ` — ${result.message}` : null}
        </p>
      )}
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={`${item.url}-${item.title}`}
            className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-violet-200"
          >
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-violet-700 underline-offset-2 hover:underline"
            >
              {item.title}
            </a>
            {item.summary && (
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.summary}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-500">
              {item.price && <span>{item.price}</span>}
              {item.source_site && <span className="font-mono">{item.source_site}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
