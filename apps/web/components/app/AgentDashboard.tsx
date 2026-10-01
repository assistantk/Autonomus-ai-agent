"use client";

import { useCallback, useState } from "react";

import { AgentTimeline } from "@/components/app/AgentTimeline";
import { ResultsList } from "@/components/app/ResultsList";
import { ScreenshotPanel } from "@/components/app/ScreenshotPanel";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { suggestStartUrl } from "@/lib/agent-api";
import { getAgentBaseUrl } from "@/lib/agent-config";
import { useAgentRun } from "@/hooks/useAgentRun";

const DEFAULT_START_URL = "https://en.wikipedia.org/wiki/Python";

function phaseVariant(phase: string): "default" | "secondary" | "destructive" | "outline" {
  if (phase === "running") {
    return "default";
  }
  if (phase === "completed") {
    return "secondary";
  }
  if (phase === "failed") {
    return "destructive";
  }
  return "outline";
}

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
      setHint("Could not reach the agent API. Start uvicorn on port 8000 and check NEXT_PUBLIC_AGENT_URL.");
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">Workspace</p>
          <h1 className="font-display text-3xl tracking-tight">Agent dashboard</h1>
          <p className="text-sm text-muted-foreground">
            API{" "}
            <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">
              {getAgentBaseUrl()}
            </code>
            {taskId && (
              <>
                {" "}
                · task{" "}
                <code className="font-mono text-xs">{taskId.slice(0, 8)}…</code>
              </>
            )}
          </p>
        </div>
        <Badge variant={phaseVariant(phase)} className="w-fit uppercase tracking-wide">
          {phase}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New run</CardTitle>
          <CardDescription>
            Task configuration for the browser agent (not account login).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={onSubmit}
            autoComplete="off"
            className="space-y-5"
            data-1p-ignore
            data-lpignore="true"
          >
            <div className="space-y-2">
              <Label htmlFor="agent-prompt">Agent prompt</Label>
              <Textarea
                id="agent-prompt"
                name="agent-prompt"
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                autoComplete="off"
                data-1p-ignore
                placeholder="What should the agent research on allowlisted sites?"
                className="min-h-[120px] resize-y"
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-[1fr_7rem]">
              <div className="space-y-2">
                <Label htmlFor="agent-start-url">Start URL (allowlisted)</Label>
                <Input
                  id="agent-start-url"
                  name="agent-start-url"
                  type="url"
                  required
                  value={startUrl}
                  onChange={(e) => setStartUrl(e.target.value)}
                  autoComplete="url"
                  inputMode="url"
                  className="font-mono text-sm"
                />
                {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="agent-max-steps">Max steps</Label>
                <Input
                  id="agent-max-steps"
                  name="agent-max-steps"
                  type="number"
                  min={1}
                  max={50}
                  value={maxSteps}
                  onChange={(e) => setMaxSteps(Number(e.target.value) || 8)}
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={isBusy}>
                {isBusy ? "Running…" : "Run agent"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void onSuggestUrl()}
                disabled={suggestLoading || isBusy}
              >
                {suggestLoading ? "Suggesting…" : "Suggest start URL"}
              </Button>
              {isBusy && (
                <Button type="button" variant="ghost" onClick={stopWatching}>
                  Stop stream
                </Button>
              )}
              {(phase === "completed" || phase === "failed") && (
                <Button type="button" variant="ghost" onClick={reset}>
                  Clear
                </Button>
              )}
            </div>
          </form>
          {runError && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Run failed</AlertTitle>
              <AlertDescription>{runError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Live timeline</CardTitle>
            <CardDescription>SSE events: status, thought, action, error</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <AgentTimeline entries={timeline} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Browser view</CardTitle>
            <CardDescription>Latest screenshot from the agent run</CardDescription>
          </CardHeader>
          <CardContent>
            <ScreenshotPanel frame={screenshot} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recommendations</CardTitle>
          <CardDescription>Outbound links open in a new tab</CardDescription>
        </CardHeader>
        <CardContent>
          <ResultsList items={items} result={result} />
        </CardContent>
      </Card>
    </div>
  );
}
