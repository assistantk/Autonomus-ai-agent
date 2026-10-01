import { getAgentBaseUrl } from "@/lib/agent-config";
import type { SuggestStartUrlResponse } from "@/lib/agent-types";

export type CreateTaskPayload = {
  prompt: string;
  start_url: string;
  max_steps?: number;
};

export type CreateTaskResponse = {
  task_id: string;
  status: string;
};

export async function createTask(payload: CreateTaskPayload): Promise<CreateTaskResponse> {
  const res = await fetch(`${getAgentBaseUrl()}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to create task (${res.status})`);
  }
  return res.json() as Promise<CreateTaskResponse>;
}

export async function suggestStartUrl(prompt: string): Promise<SuggestStartUrlResponse> {
  const params = new URLSearchParams({ prompt });
  const res = await fetch(`${getAgentBaseUrl()}/debug/suggest-start-url?${params}`);
  if (!res.ok) {
    throw new Error(`Suggest URL failed (${res.status})`);
  }
  return res.json() as Promise<SuggestStartUrlResponse>;
}

export function taskStreamUrl(taskId: string): string {
  return `${getAgentBaseUrl()}/tasks/${taskId}/stream`;
}
