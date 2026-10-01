import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CORE_SOURCE_DOMAINS, EXTENDED_SOURCE_HINT } from "@/lib/sources";

const STEPS = [
  {
    title: "Describe your goal",
    body: "Write a natural-language prompt — what to research or compare on allowed sites.",
  },
  {
    title: "Agent browses for you",
    body: "LangGraph plans steps, Playwright opens pages, and you see live progress.",
  },
  {
    title: "Get links, not checkout",
    body: "Results are titles, summaries, and outbound URLs you open yourself.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-zinc-200 bg-gradient-to-b from-white to-zinc-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Curated web research
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Research the web, get links, no checkout
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-600">
              An autonomous browser agent that searches allowlisted sources, summarizes what it
              finds, and returns recommendation links — never cart, payment, or purchase flows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/app"
                className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800"
              >
                Open app
              </Link>
              <a
                href="#sources"
                className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100"
              >
                View sources
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-3">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm"
                >
                  <span className="text-sm font-semibold text-emerald-700">Step {index + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="sources" className="border-b border-zinc-200 bg-zinc-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight">Curated sources</h2>
            <p className="mt-2 max-w-2xl text-zinc-600">
              MVP focuses on five core domains. Each has two primary sites on the allowlist.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CORE_SOURCE_DOMAINS.map((domain) => (
                <li
                  key={domain.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="font-semibold">{domain.label}</h3>
                  <p className="mt-1 text-sm text-zinc-600">{domain.description}</p>
                  <p className="mt-3 text-sm font-medium text-zinc-800">
                    {domain.primary} · {domain.secondary}
                  </p>
                </li>
              ))}
              <li className="flex flex-col justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-5">
                <h3 className="font-semibold text-zinc-800">And more</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {EXTENDED_SOURCE_HINT}
                </p>
              </li>
            </ul>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight">Trust and limits</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              <li className="rounded-xl border border-zinc-200 p-5 text-sm text-zinc-600">
                <strong className="block text-zinc-900">Allowlist only</strong>
                The agent cannot browse arbitrary URLs — only approved hosts from the product spec.
              </li>
              <li className="rounded-xl border border-zinc-200 p-5 text-sm text-zinc-600">
                <strong className="block text-zinc-900">Links, not purchases</strong>
                No add-to-cart, checkout, or payment actions — you follow links in your own browser.
              </li>
              <li className="rounded-xl border border-zinc-200 p-5 text-sm text-zinc-600">
                <strong className="block text-zinc-900">Human in the loop</strong>
                CAPTCHA, login walls, and blocked steps pause the run until you intervene.
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
