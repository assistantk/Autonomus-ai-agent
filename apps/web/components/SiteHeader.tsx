import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home" },
  { href: "/app", label: "App" },
  { href: "/history", label: "History" },
];

type SiteHeaderProps = {
  tone?: "dark" | "light";
};

export function SiteHeader({ tone = "light" }: SiteHeaderProps) {
  const isDark = tone === "dark";

  return (
    <header
      className={cn(
        "sticky top-0 z-20 border-b backdrop-blur-md",
        isDark ? "border-white/10 bg-black/30" : "border-border bg-background/90",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2 font-semibold tracking-tight",
            isDark ? "text-white" : "text-foreground",
          )}
        >
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-lg text-xs font-bold",
              isDark
                ? "bg-gradient-to-br from-cyan-400 to-violet-500 text-black"
                : "bg-primary text-primary-foreground",
            )}
          >
            AW
          </span>
          <span className="hidden sm:inline">Autonomous Web Agent</span>
        </Link>
        <nav className="flex items-center gap-1" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                isDark && "text-zinc-300 hover:bg-white/10 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/app"
            className={cn(buttonVariants({ size: "sm" }), "ml-1 hidden sm:inline-flex")}
          >
            Launch
          </Link>
        </nav>
      </div>
    </header>
  );
}
