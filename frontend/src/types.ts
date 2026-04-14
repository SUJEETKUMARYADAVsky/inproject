export type UserRole = "user" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
  owner?: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}
