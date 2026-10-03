"use client";

import { cn } from "@/lib/utils";
import type { RunStage } from "@/lib/run-stage";
import type { RunPhase } from "@/lib/agent-types";

type RunProgressProps = {
  stage: RunStage;
  phase: RunPhase;
};

export function RunProgress({ stage, phase }: RunProgressProps) {
  const active = phase === "starting" || phase === "running";
  const failed = phase === "failed";
  const done = phase === "completed";
  const cancelled = phase === "cancelled";

  return (
    <div className="space-y-2.5 border-b border-border/60 px-4 py-3 sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p
            className={cn(
              "text-sm font-medium leading-snug",
              failed && "text-destructive",
              done && "text-foreground",
              active && "text-foreground",
              phase === "idle" && "text-foreground",
            )}
          >
            {stage.label}
          </p>
          {stage.hint && phase === "idle" && (
            <p className="text-xs leading-relaxed text-muted-foreground">{stage.hint}</p>
          )}
        </div>
        {active && (
          <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
            {Math.round(stage.progress)}%
          </span>
        )}
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted/80"
        role="progressbar"
        aria-valuenow={stage.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={stage.label}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            failed && "bg-destructive/90",
            done && "bg-emerald-500",
            cancelled && "bg-muted-foreground/50",
            active && "bg-primary",
            phase === "idle" && "bg-primary/30",
          )}
          style={{
            width: phase === "idle" ? "0%" : `${Math.max(stage.progress, 4)}%`,
          }}
        />
      </div>
    </div>
  );
}
