import { AgentDashboard } from "@/components/app/AgentDashboard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function AppWorkspacePage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-background via-background to-muted/50">
      <SiteHeader tone="light" />
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        <AgentDashboard />
      </main>
      <SiteFooter tone="light" />
    </div>
  );
}
