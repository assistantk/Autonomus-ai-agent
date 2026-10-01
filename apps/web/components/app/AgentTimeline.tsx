"use client";

import type { AgentAction, TimelineEntry } from "@/lib/agent-types";

type AgentTimelineProps = {
  entries: TimelineEntry[];
};

function formatAction(a: AgentAction): string {
  const parts = [a.action_type];
  if (a.ref != null) {
    parts.push(`ref ${a.ref}`);
  }
  if (a.url) {
    parts.push(a.url);
  }
  if (a.text) {
    parts.push(`"${a.text.slice(0, 40)}${a.text.length > 40 ? "…" : ""}"`);
  }
  return parts.join(" · ");
}

export function AgentTimeline({ entries }: AgentTimelineProps) {
  if (entries.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 px-4 py-8 text-center text-sm text-zinc-500">
        Run a task to see thoughts, actions, and status updates here.
      </p>
    );
  }

  return (
    <ol className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="rounded-lg border border-zinc-200/80 bg-white px-3 py-2.5 text-sm shadow-sm"
        >
          {entry.kind === "thought" && (
            <>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-600">
                Thought
              </span>
              <p className="mt-1 leading-relaxed text-zinc-700">{entry.text}</p>
            </>
          )}
          {entry.kind === "action" && (
            <>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-cyan-700">
                Action
              </span>
              <p className="mt-1 font-mono text-xs text-zinc-800">{formatAction(entry.action)}</p>
            </>
          )}
          {entry.kind === "status" && (
            <span className="font-medium text-zinc-600">
              Status: <span className="text-zinc-900">{entry.status}</span>
            </span>
          )}
          {entry.kind === "error" && (
            <>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-red-600">
                Error
              </span>
              <p className="mt-1 text-red-700">{entry.message}</p>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
