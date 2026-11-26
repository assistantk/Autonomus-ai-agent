"use client";

import { buttonVariants } from "@/components/ui/button";
import { taskExportUrl } from "@/lib/agent-api";
import { cn } from "@/lib/utils";

type ExportResultsProps = {
  taskId: string;
  disabled?: boolean;
};

export function ExportResults({ taskId, disabled }: ExportResultsProps) {
  const formats = [
    { id: "json" as const, label: "JSON" },
    { id: "csv" as const, label: "CSV" },
    { id: "markdown" as const, label: "Markdown" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {formats.map((fmt) => (
        <a
          key={fmt.id}
          href={disabled ? undefined : taskExportUrl(taskId, fmt.id)}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            disabled && "pointer-events-none opacity-50",
          )}
          download
          target="_blank"
          rel="noopener noreferrer"
        >
          Download {fmt.label}
        </a>
      ))}
    </div>
  );
}
