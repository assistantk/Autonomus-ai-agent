"use client";

import { useEffect, useState } from "react";

import { useRuntimeSettings } from "@/hooks/useRuntimeSettings";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { settingsCopy } from "@/lib/ui-copy";

type RuntimeSettingsPanelProps = {
  disabled?: boolean;
  className?: string;
};

export function RuntimeSettingsPanel({ disabled, className }: RuntimeSettingsPanelProps) {
  const { settings, loading, saving, error, patch } = useRuntimeSettings(disabled);
  const [maxStepsInput, setMaxStepsInput] = useState("");

  useEffect(() => {
    if (settings) {
      setMaxStepsInput(String(settings.agent_max_steps));
    }
  }, [settings?.agent_max_steps, settings]);

  const showBrowser = settings ? !settings.headless : false;

  const commitMaxSteps = () => {
    const parsed = Number.parseInt(maxStepsInput, 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50) {
      if (settings) {
        setMaxStepsInput(String(settings.agent_max_steps));
      }
      return;
    }
    if (settings && parsed !== settings.agent_max_steps) {
      void patch({ agent_max_steps: parsed });
    }
  };

  return (
    <div className={cn("space-y-4 border-t px-3 py-3", className)}>
      <div>
        <h3 className="text-sm font-semibold">{settingsCopy.title}</h3>
        <p className="text-xs leading-relaxed text-muted-foreground">{settingsCopy.hint}</p>
      </div>

      {loading && !settings && (
        <p className="text-xs text-muted-foreground">{settingsCopy.loading}</p>
      )}

      {settings && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="runtime-max-steps" className="text-xs">
              {settingsCopy.maxStepsLabel}
            </Label>
            <Input
              id="runtime-max-steps"
              type="number"
              min={1}
              max={50}
              inputMode="numeric"
              value={maxStepsInput}
              disabled={disabled || saving}
              className="h-8 text-sm"
              onChange={(e) => setMaxStepsInput(e.target.value)}
              onBlur={() => commitMaxSteps()}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitMaxSteps();
                }
              }}
            />
            <p className="text-[11px] text-muted-foreground">{settingsCopy.maxStepsHint}</p>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border/70 bg-muted/30 px-2.5 py-2">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary"
              checked={showBrowser}
              disabled={disabled || saving}
              onChange={(e) => {
                void patch({ headless: !e.target.checked });
              }}
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium">{settingsCopy.showBrowserLabel}</span>
              <span className="block text-[11px] leading-snug text-muted-foreground">
                {settingsCopy.showBrowserHint}
              </span>
            </span>
          </label>

          <p className="text-[11px] text-muted-foreground">{settingsCopy.keysNote}</p>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
      {saving && <p className="text-xs text-muted-foreground">{settingsCopy.saving}</p>}
    </div>
  );
}
