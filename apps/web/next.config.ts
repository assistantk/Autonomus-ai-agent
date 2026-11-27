import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  async rewrites() {
    const agentUrl =
      process.env.AGENT_SERVICE_URL ||
      process.env.NEXT_PUBLIC_AGENT_URL ||
      "http://localhost:8000";
    return [
      {
        source: "/api/:path*",
        destination: `${agentUrl.replace(/\/$/, "")}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
