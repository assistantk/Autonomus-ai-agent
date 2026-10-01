import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Task history — SQLite-backed list in Chapter 13. */
export default function HistoryPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">History</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Past runs</h1>
        <p className="mt-4 leading-relaxed text-zinc-600">
          Saved task history arrives in Chapter 13. For now, use the API or LangSmith to review
          recent agent runs.
        </p>
        <Link
          href="/app"
          className="mt-8 inline-flex w-fit rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Open app
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
