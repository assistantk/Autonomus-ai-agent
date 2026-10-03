import Link from "next/link";

import { TaskHistory } from "@/components/app/TaskHistory";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
export default function HistoryPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-background to-muted/40">
      <SiteHeader tone="light" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl tracking-tight">Past runs</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Searches you started on the app are saved here — even after you restart the agent.
            </p>
          </div>
          <Link
            href="/app"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            New search
          </Link>
        </div>
        <TaskHistory />
      </main>
      <SiteFooter tone="light" />
    </div>
  );
}
