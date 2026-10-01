"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RecommendationItem, RunResult } from "@/lib/agent-types";

type ResultsListProps = {
  items: RecommendationItem[];
  result: RunResult | null;
};

export function ResultsList({ items, result }: ResultsListProps) {
  if (!result && items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed bg-muted/40 px-4 py-8 text-center text-sm text-muted-foreground">
        Recommendation links show up when the agent finishes successfully.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {result && (
        <p className="text-sm text-muted-foreground">
          {result.message ??
            (result.status === "done"
              ? "Run finished successfully."
              : result.status === "need_human"
                ? "This step needs your help in the browser (e.g. sign-in or CAPTCHA)."
                : null)}
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={`${item.url}-${item.title}`}>
            <Card className="h-full transition-colors hover:border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-base leading-snug">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </a>
                </CardTitle>
                {item.summary && <CardDescription>{item.summary}</CardDescription>}
              </CardHeader>
              {(item.price || item.source_site) && (
                <CardContent className="pt-0 text-xs text-muted-foreground">
                  {item.price && <span>{item.price}</span>}
                  {item.price && item.source_site && " · "}
                  {item.source_site && <span className="font-mono">{item.source_site}</span>}
                </CardContent>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
