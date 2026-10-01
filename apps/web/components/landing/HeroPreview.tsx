/** Decorative product preview for the marketing hero (static, no agent logic). */

export function HeroPreview() {
  return (
    <div className="relative mx-auto mt-14 w-full max-w-lg lg:mt-0 lg:max-w-none lg:flex-1">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-cyan-500/20 via-violet-500/10 to-transparent blur-2xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-2xl shadow-black/50 ring-1 ring-white/5 backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400/90" />
          <span className="size-2.5 rounded-full bg-amber-400/90" />
          <span className="size-2.5 rounded-full bg-emerald-400/90" />
          <span className="ml-3 font-mono text-xs text-zinc-500">agent workspace</span>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Your prompt
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">
              Find well-reviewed wireless headphones under $200 on allowed stores — links only.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-300">
                Planning
              </span>
              <span className="rounded-full bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-300">
                Step 3 · Best Buy
              </span>
            </div>
            <p className="text-sm text-zinc-400">
              Opening product listings and collecting titles with outbound links…
            </p>
          </div>
          <ul className="space-y-2 border-t border-white/10 pt-4">
            {[
              { title: "Sony WH-CH720N", site: "bestbuy.com" },
              { title: "JBL Tune 770NC", site: "newegg.com" },
            ].map((item) => (
              <li
                key={item.title}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-black/30 px-3 py-2.5"
              >
                <span className="truncate text-sm text-zinc-100">{item.title}</span>
                <span className="shrink-0 font-mono text-[11px] text-cyan-400/90">{item.site}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
