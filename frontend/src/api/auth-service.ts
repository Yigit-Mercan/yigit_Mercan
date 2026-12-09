import { api } from "./client";
import type { User } from "../types/campus-event";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: User;
}

export async function register(input: RegisterInput): Promise<User> {
  const res = await api.post<User>("/auth/register", input);
  return res.data;
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const res = await api.post<LoginResult>("/auth/login", input);
  return res.data;
}

// GET /auth/me: token hâlâ geçerli mi, kim olarak girişliyim?
export async function getCurrentUser(): Promise<User> {
  const res = await api.get<User>("/auth/me");
  return res.data;
}
