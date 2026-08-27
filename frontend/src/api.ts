const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export type Priority = "low" | "medium" | "high";

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatar_color: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  is_complete: boolean;
  assignee: number | null;
  assignee_detail: TeamMember | null;
  due_date: string | null;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  assignee?: number | null;
  due_date?: string | null;
  priority?: Priority;
  is_complete?: boolean;
}

export interface TaskFilters {
  search?: string;
  status?: "complete" | "incomplete";
  assignee?: number;
  priority?: Priority;
}

/** Carries DRF's per-field validation errors, e.g. { title: ["This field is required."] } */
export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string[]>;

  constructor(status: number, fieldErrors: Record<string, string[]> = {}) {
    super(`Request failed with status ${status}`);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!response.ok) {
    let fieldErrors: Record<string, string[]> = {};
    try {
      fieldErrors = await response.json();
    } catch {
      // non-JSON error body; status alone is enough
    }
    throw new ApiError(response.status, fieldErrors);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export function fetchTeamMembers(): Promise<TeamMember[]> {
  return request("/api/team-members/");
}

export function fetchTasks(filters: TaskFilters = {}): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.assignee !== undefined) params.set("assignee", String(filters.assignee));
  if (filters.priority) params.set("priority", filters.priority);
  const query = params.toString();
  return request(`/api/tasks/${query ? `?${query}` : ""}`);
}

export function createTask(input: TaskInput): Promise<Task> {
  return request("/api/tasks/", { method: "POST", body: JSON.stringify(input) });
}

export function updateTask(id: number, patch: Partial<TaskInput>): Promise<Task> {
  return request(`/api/tasks/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function deleteTask(id: number): Promise<void> {
  return request(`/api/tasks/${id}/`, { method: "DELETE" });
}
