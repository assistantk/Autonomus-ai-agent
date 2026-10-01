import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-zinc-600">
          Recommendations and links only — no checkout in the agent.
        </p>
        <div className="flex flex-wrap gap-4 text-sm font-medium">
          <Link
            href="https://github.com"
            className="text-zinc-700 underline-offset-4 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub (placeholder)
          </Link>
          <a href="#" className="text-zinc-700 underline-offset-4 hover:underline">
            Docs (placeholder)
          </a>
        </div>
      </div>
    </footer>
  );
}
