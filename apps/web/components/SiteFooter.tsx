import Link from "next/link";

type SiteFooterProps = {
  tone?: "dark" | "light";
};

export function SiteFooter({ tone = "light" }: SiteFooterProps) {
  const isDark = tone === "dark";

  return (
    <footer
      className={
        isDark
          ? "border-t border-zinc-800 bg-zinc-950"
          : "border-t border-zinc-200 bg-zinc-50"
      }
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className={`text-sm font-medium ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
            Autonomous Web Agent
          </p>
          <p className={`mt-1 text-sm ${isDark ? "text-zinc-500" : "text-zinc-600"}`}>
            Recommendations and links only — no checkout in the agent.
          </p>
        </div>
        <div className="flex flex-wrap gap-6 text-sm font-medium">
          <Link
            href="https://github.com/AliSadeghi-dev/Autonomous-Web-Agent"
            className={
              isDark
                ? "text-zinc-400 underline-offset-4 transition hover:text-white hover:underline"
                : "text-zinc-700 underline-offset-4 hover:underline"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </Link>
          <a
            href="https://github.com/AliSadeghi-dev/Autonomous-Web-Agent#readme"
            className={
              isDark
                ? "text-zinc-400 underline-offset-4 transition hover:text-white hover:underline"
                : "text-zinc-700 underline-offset-4 hover:underline"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </div>
    </footer>
  );
}
