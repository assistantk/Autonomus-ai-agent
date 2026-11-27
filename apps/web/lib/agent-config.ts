export function getAgentBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_AGENT_URL?.replace(/\/$/, "");
  if (fromEnv) {
    return fromEnv;
  }
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return "/api";
  }
  return "http://localhost:8000";
}
