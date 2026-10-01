"use client";

import {
  BookOpen,
  Clapperboard,
  Newspaper,
  Plane,
  ShoppingBag,
  Shirt,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { WorkflowTool } from "@/lib/workflows";

const ICONS: Record<string, LucideIcon> = {
  knowledge: BookOpen,
  news: Newspaper,
  marketplace: ShoppingBag,
  electronics: Sparkles,
  fashion: Shirt,
  travel: Plane,
  entertainment: Clapperboard,
  reviews: Star,
};

type WorkflowPickerProps = {
  tools: WorkflowTool[];
  value: string | null;
  onChange: (id: string) => void;
  disabled?: boolean;
};

export function WorkflowPicker({ tools, value, onChange, disabled }: WorkflowPickerProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tools.map((tool) => {
        const Icon = ICONS[tool.id] ?? Sparkles;
        const selected = value === tool.id;
        return (
          <button
            key={tool.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(tool.id)}
            className={cn(
              "rounded-xl border bg-card p-4 text-left transition-all",
              "hover:border-primary/40 hover:shadow-sm",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected && "border-primary ring-2 ring-primary/20 shadow-md",
              disabled && "pointer-events-none opacity-60",
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-lg",
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{tool.label}</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {tool.description}
                </span>
                <span className="mt-2 flex flex-wrap gap-1">
                  {tool.sources.map((s) => (
                    <Badge key={s} variant="secondary" className="text-[10px] font-normal">
                      {s}
                    </Badge>
                  ))}
                </span>
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
