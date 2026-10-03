"use client";

import { RunProgress } from "@/components/app/RunProgress";
import { ScreenshotPanel } from "@/components/app/ScreenshotPanel";
import { workspace } from "@/lib/ui-copy";
import type { RunPhase, ScreenshotFrame } from "@/lib/agent-types";
import type { RunStage } from "@/lib/run-stage";

type LivePreviewProps = {
  frame: ScreenshotFrame | null;
  stage: RunStage;
  phase: RunPhase;
  size?: "hero" | "compact";
};

export function LivePreview({ frame, stage, phase, size = "compact" }: LivePreviewProps) {
  return (
    <section className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-sm lg:min-h-[380px]">
      <div className="flex items-center justify-between gap-2 border-b border-border/50 px-4 py-2.5 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold">{workspace.previewTitle}</h2>
          <p className="text-xs text-muted-foreground">{workspace.previewHint}</p>
        </div>
      </div>
      <RunProgress stage={stage} phase={phase} />
      <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-4">
        <ScreenshotPanel frame={frame} variant={size} className="min-h-0 flex-1" />
      </div>
    </section>
  );
}
