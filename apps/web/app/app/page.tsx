import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Agent dashboard — implemented in Chapter 12. */
export default function AppWorkspacePage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Workspace</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Agent dashboard</h1>
        <p className="mt-4 leading-relaxed text-zinc-600">
          Chapter 12 adds the prompt form, live SSE timeline, screenshots, and recommendation
          results. You reached the correct route from the landing CTA.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex w-fit rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-zinc-100"
        >
          Back to home
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
