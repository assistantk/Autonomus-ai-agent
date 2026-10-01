import { getAgentBaseUrl } from "@/lib/agent-config";
import type { WorkflowListResponse } from "@/lib/workflows";

export type CreateTaskPayload = {
  prompt: string;
  workflow: string;
  max_steps?: number;
};

export type CreateTaskResponse = {
  task_id: string;
  status: string;
  workflow?: string | null;
  start_url?: string | null;
};

export async function fetchWorkflows(): Promise<WorkflowListResponse> {
  const res = await fetch(`${getAgentBaseUrl()}/workflows`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to load workflows (${res.status})`);
  }
  return res.json() as Promise<WorkflowListResponse>;
}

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

export function taskStreamUrl(taskId: string): string {
  return `${getAgentBaseUrl()}/tasks/${taskId}/stream`;
}
