"use client";

import type { ScreenshotFrame } from "@/lib/agent-types";

type ScreenshotPanelProps = {
  frame: ScreenshotFrame | null;
};

export function ScreenshotPanel({ frame }: ScreenshotPanelProps) {
  if (!frame) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed bg-muted/30">
        <p className="px-4 text-center text-sm text-muted-foreground">
          Latest browser screenshot appears here during a run.
        </p>
      </div>
    );
  }

  const src = `data:${frame.mime};base64,${frame.base64}`;

  return (
    <figure className="overflow-hidden rounded-lg border bg-zinc-950 shadow-md">
      {/* eslint-disable-next-line @next/next/no-img-element -- SSE delivers base64 PNG */}
      <img
        src={src}
        alt={frame.title || "Agent browser view"}
        className="aspect-video w-full object-cover object-top"
      />
      <figcaption className="border-t border-zinc-800 bg-zinc-900 px-3 py-2">
        <p className="truncate text-xs font-medium text-zinc-200">
          {frame.title || "Untitled page"}
        </p>
        <p className="truncate font-mono text-[11px] text-zinc-500">{frame.url}</p>
      </figcaption>
    </figure>
  );
}
