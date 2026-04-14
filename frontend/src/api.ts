import type { ApiEnvelope, AuthPayload, Task, User } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/v1";

const buildHeaders = (token?: string): HeadersInit => {
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const parseResponse = async <T>(response: Response): Promise<ApiEnvelope<T>> => {
  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
};

const request = async <T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<ApiEnvelope<T>> => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: buildHeaders(token)
  });

  return parseResponse<T>(response);
};

export const registerUser = async (payload: {
  name: string;
  email: string;
  password: string;
  role?: "user" | "admin";
  adminKey?: string;
}): Promise<ApiEnvelope<AuthPayload>> => {
  return request<AuthPayload>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
};

export const loginUser = async (payload: {
  email: string;
  password: string;
}): Promise<ApiEnvelope<AuthPayload>> => {
  return request<AuthPayload>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
};

export const getProfile = async (token: string): Promise<ApiEnvelope<{ user: User }>> => {
  return request<{ user: User }>("/auth/me", { method: "GET" }, token);
};

export const getMyTasks = async (token: string): Promise<ApiEnvelope<Task[]>> => {
  return request<Task[]>("/tasks", { method: "GET" }, token);
};

export const getAllTasks = async (token: string): Promise<ApiEnvelope<Task[]>> => {
  return request<Task[]>("/tasks/all", { method: "GET" }, token);
};

export const createTask = async (
  token: string,
  payload: { title: string; description?: string }
): Promise<ApiEnvelope<Task>> => {
  return request<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
};

export const updateTask = async (
  token: string,
  taskId: string,
  payload: { title?: string; description?: string; completed?: boolean }
): Promise<ApiEnvelope<Task>> => {
  return request<Task>(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  }, token);
};

export const deleteTask = async (token: string, taskId: string): Promise<ApiEnvelope<null>> => {
  return request<null>(`/tasks/${taskId}`, {
    method: "DELETE"
  }, token);
};
