export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 font-sans text-zinc-900">
      <main className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Autonomous Web Agent
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Web dashboard placeholder
        </h1>
        <p className="mt-4 leading-relaxed text-zinc-600">
          Chapter 1 scaffold: Next.js runs here. The marketing landing page and agent
          workspace arrive in Chapters 11–12. The FastAPI agent API should respond at{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm">
            localhost:8000/health
          </code>
          .
        </p>
      </main>
    </div>
  );
}
