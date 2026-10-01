"use client";

import { useEffect, useMemo, useState } from "react";

import { AgentTimeline } from "@/components/app/AgentTimeline";
import { ResultsList } from "@/components/app/ResultsList";
import { ScreenshotPanel } from "@/components/app/ScreenshotPanel";
import { WorkflowPicker } from "@/components/app/WorkflowPicker";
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { fetchWorkflows } from "@/lib/agent-api";
import { useAgentRun } from "@/hooks/useAgentRun";
import { FALLBACK_WORKFLOWS, type WorkflowTool } from "@/lib/workflows";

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
  const [tools, setTools] = useState<WorkflowTool[]>(FALLBACK_WORKFLOWS);
  const [workflowId, setWorkflowId] = useState<string | null>("knowledge");
  const [prompt, setPrompt] = useState("");
  const [maxSteps, setMaxSteps] = useState(15);

  const {
    phase,
    taskId,
    timeline,
    screenshot,
    items,
    runError,
    result,
    runMeta,
    startRun,
    reset,
    stopWatching,
  } = useAgentRun();

  const selectedTool = useMemo(
    () => tools.find((t) => t.id === workflowId) ?? null,
    [tools, workflowId],
  );

  useEffect(() => {
    void fetchWorkflows()
      .then((data) => {
        if (data.tools.length > 0) {
          setTools(data.tools);
        }
      })
      .catch(() => {
        /* keep FALLBACK_WORKFLOWS */
      });
  }, []);

  useEffect(() => {
    if (selectedTool && !prompt.trim()) {
      setPrompt(selectedTool.example_prompt);
    }
  }, [selectedTool?.id]); // eslint-disable-line react-hooks/exhaustive-deps -- seed example once per tool

  const isBusy = phase === "starting" || phase === "running";

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !workflowId || isBusy) {
      return;
    }
    void startRun(prompt.trim(), workflowId, maxSteps);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-tight">Research workspace</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Pick what kind of task you are running, ask in plain language — the agent chooses
            allowlisted sites for you.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={phaseVariant(phase)} className="uppercase tracking-wide">
            {phase}
          </Badge>
          {taskId && (
            <Badge variant="outline" className="font-mono text-xs">
              {taskId.slice(0, 8)}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">1 · Choose a tool</CardTitle>
              <CardDescription>
                Each tool maps to curated sources (PRD allowlist). No URL typing required.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WorkflowPicker
                tools={tools}
                value={workflowId}
                onChange={setWorkflowId}
                disabled={isBusy}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">2 · Ask your question</CardTitle>
              <CardDescription>
                {selectedTool
                  ? `We start on ${selectedTool.sources[0]} and may use ${selectedTool.sources.slice(1).join(" or ") || "related sites"}.`
                  : "Select a tool first."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={onSubmit}
                autoComplete="off"
                className="space-y-4"
                data-1p-ignore
                data-lpignore="true"
              >
                <div className="space-y-2">
                  <Label htmlFor="agent-prompt">Your question</Label>
                  <Textarea
                    id="agent-prompt"
                    name="agent-question"
                    rows={5}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    autoComplete="off"
                    data-1p-ignore
                    placeholder="Describe what you want to find…"
                    className="min-h-[140px] resize-y text-base"
                    disabled={!workflowId || isBusy}
                  />
                </div>
                <div className="flex flex-wrap items-end gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="agent-max-steps">Max steps</Label>
                    <Input
                      id="agent-max-steps"
                      type="number"
                      min={1}
                      max={50}
                      value={maxSteps}
                      onChange={(e) => setMaxSteps(Number(e.target.value) || 10)}
                      className="w-24"
                      disabled={isBusy}
                    />
                  </div>
                  <div className="flex flex-1 flex-wrap gap-2">
                    <Button type="submit" disabled={!workflowId || isBusy || !prompt.trim()} size="lg">
                      {isBusy ? "Running…" : "Run research"}
                    </Button>
                    {isBusy && (
                      <Button type="button" variant="outline" onClick={stopWatching}>
                        Stop stream
                      </Button>
                    )}
                    {(phase === "completed" || phase === "failed") && (
                      <Button type="button" variant="ghost" onClick={reset}>
                        New run
                      </Button>
                    )}
                  </div>
                </div>
              </form>
              {runError && (
                <Alert variant="destructive" className="mt-4">
                  <AlertTitle>Run failed</AlertTitle>
                  <AlertDescription className="break-words">{runError}</AlertDescription>
                </Alert>
              )}
              {runMeta?.startUrl && (
                <p className="mt-4 font-mono text-[11px] text-muted-foreground">
                  Start: {runMeta.startUrl}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-7">
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Live browser</CardTitle>
              <CardDescription>Updates as the agent navigates</CardDescription>
            </CardHeader>
            <CardContent>
              <ScreenshotPanel frame={screenshot} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Agent trace</CardTitle>
              <CardDescription>Thoughts, actions, and status</CardDescription>
            </CardHeader>
            <CardContent>
              <AgentTimeline entries={timeline} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Links for you</CardTitle>
              <CardDescription>Open in your browser — we never checkout</CardDescription>
            </CardHeader>
            <CardContent>
              <ResultsList items={items} result={result} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />
      <p className="text-center text-xs text-muted-foreground">
        Recommendations + outbound links only · Allowlisted hosts · Human-in-the-loop for CAPTCHA
      </p>
    </div>
  );
}
