import Link from "next/link";

const nav = [
  { href: "/", label: "Home" },
  { href: "/app", label: "App" },
  { href: "/history", label: "History" },
];

type SiteHeaderProps = {
  /** Dark hero pages use light nav text; app stubs use light bar. */
  tone?: "dark" | "light";
};

export function SiteHeader({ tone = "light" }: SiteHeaderProps) {
  const isDark = tone === "dark";

  return (
    <header
      className={
        isDark
          ? "absolute inset-x-0 top-0 z-20 border-b border-white/5 bg-black/20 backdrop-blur-md"
          : "border-b border-zinc-200/80 bg-white/90 backdrop-blur-sm"
      }
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className={`flex items-center gap-2 font-semibold tracking-tight ${
            isDark ? "text-white" : "text-zinc-900"
          }`}
        >
          <span
            className={`flex size-8 items-center justify-center rounded-lg text-xs font-bold ${
              isDark
                ? "bg-gradient-to-br from-cyan-400 to-violet-500 text-black"
                : "bg-zinc-900 text-white"
            }`}
          >
            AW
          </span>
          <span className="hidden sm:inline">Autonomous Web Agent</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                isDark
                  ? "rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  : "rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
              }
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/app"
            className={
              isDark
                ? "ml-1 hidden rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 sm:inline-flex"
                : "ml-1 hidden rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 sm:inline-flex"
            }
          >
            Launch
          </Link>
        </nav>
      </div>
    </header>
  );
}
