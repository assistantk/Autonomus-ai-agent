import Link from "next/link";

import { HeroPreview } from "@/components/landing/HeroPreview";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CORE_SOURCE_DOMAINS, EXTENDED_SOURCE_HINT } from "@/lib/sources";

const STEPS = [
  {
    num: "01",
    title: "Describe your goal",
    body: "Tell the agent what to research — compare products, read news, or pull reference links.",
  },
  {
    num: "02",
    title: "Watch it browse",
    body: "It plans steps, opens real pages on allowlisted sites, and streams progress live.",
  },
  {
    num: "03",
    title: "Open links yourself",
    body: "You get titles, short summaries, and URLs. No cart, checkout, or payments.",
  },
];

const TRUST = [
  {
    title: "Allowlist only",
    body: "Navigation stays on approved hosts from the product spec — not the whole open web.",
  },
  {
    title: "Links, not purchases",
    body: "The agent never completes checkout. You decide what to open and buy elsewhere.",
  },
  {
    title: "Human in the loop",
    body: "CAPTCHA, login walls, or risky steps pause the run until you take over.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100">
      <section className="relative isolate overflow-hidden pb-24 pt-28 sm:pb-32 sm:pt-36">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-violet-600/25 blur-[120px]" />
          <div className="absolute -left-32 top-40 h-72 w-72 rounded-full bg-cyan-500/20 blur-[100px]" />
          <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-fuchsia-600/15 blur-[90px]" />
          <div className="landing-grid absolute inset-0 opacity-[0.35]" />
        </div>

        <SiteHeader tone="dark" />

        <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 sm:px-6 lg:flex-row lg:items-center lg:gap-12">
          <div className="max-w-xl lg:flex-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              Curated sources · Live browser agent
            </p>
            <h1 className="font-display mt-8 text-4xl leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
              Research the web.
              <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-white to-violet-300 bg-clip-text text-transparent">
                Get links, not checkout.
              </span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-400">
              An autonomous agent that reads allowlisted stores and publishers, then returns
              recommendation links you can trust — transparent limits, no hidden purchase flows.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/app"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-zinc-900 shadow-lg shadow-violet-500/20 transition hover:bg-zinc-100"
              >
                Open app
              </Link>
              <a
                href="#sources"
                className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/5"
              >
                Explore sources
              </a>
            </div>
            <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              <div>
                <dt className="text-xs uppercase tracking-wider text-zinc-500">Domains</dt>
                <dd className="font-display mt-1 text-2xl text-white">5+</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-zinc-500">Output</dt>
                <dd className="font-display mt-1 text-2xl text-white">Links</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-zinc-500">Checkout</dt>
                <dd className="font-display mt-1 text-2xl text-white">Never</dd>
              </div>
            </dl>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0c0c10] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-400/90">
            How it works
          </p>
          <h2 className="font-display mt-3 max-w-lg text-3xl text-white sm:text-4xl">
            From prompt to curated links in three beats
          </h2>
          <ol className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.num} className="group relative">
                <span className="font-display text-5xl font-normal text-white/10 transition group-hover:text-violet-500/25">
                  {step.num}
                </span>
                <h3 className="mt-2 text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="sources" className="bg-[#fafafa] py-20 text-zinc-900 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-600">
            Allowlist
          </p>
          <h2 className="font-display mt-3 text-3xl tracking-tight sm:text-4xl">
            Five core domains, two trusted sites each
          </h2>
          <p className="mt-4 max-w-2xl text-zinc-600">
            MVP coverage from the product spec — marketplace, electronics, fashion, news, and
            knowledge. Extended categories join the same allowlist over time.
          </p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_SOURCE_DOMAINS.map((domain) => (
              <li
                key={domain.id}
                className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div
                  className={`absolute -right-8 -top-8 size-32 rounded-full ${domain.glow} blur-2xl transition group-hover:opacity-100`}
                />
                <p className={`relative text-xs font-semibold uppercase tracking-wider ${domain.accent}`}>
                  {domain.label}
                </p>
                <h3 className="relative mt-2 text-lg font-semibold">{domain.description}</h3>
                <p className="relative mt-4 font-mono text-sm text-zinc-500">
                  {domain.primary}
                  <span className="text-zinc-300"> · </span>
                  {domain.secondary}
                </p>
              </li>
            ))}
            <li className="flex flex-col justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-100/50 p-6">
              <h3 className="font-display text-xl text-zinc-800">And more</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">{EXTENDED_SOURCE_HINT}</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#060608] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl text-white sm:text-4xl">Built with clear boundaries</h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {TRUST.map((item) => (
              <li
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm"
              >
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-600/20 to-cyan-600/10 p-8 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-2xl text-white">Ready to run a task?</p>
              <p className="mt-2 text-sm text-zinc-300">
                Open the workspace — live preview, exports, history, and run settings in one place.
              </p>
            </div>
            <Link
              href="/app"
              className="inline-flex shrink-0 rounded-full bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
            >
              Go to app
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter tone="dark" />
    </div>
  );
}
