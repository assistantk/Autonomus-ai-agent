import { AgentDashboard } from "@/components/app/AgentDashboard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function AppWorkspacePage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-100 text-zinc-900">
      <SiteHeader tone="light" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <AgentDashboard />
      </main>
      <SiteFooter tone="light" />
    </div>
  );
}
