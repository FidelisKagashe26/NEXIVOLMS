// src/api/auth.ts
import { http } from "@/lib/http";
import { setTokens, clearTokens, getRefreshToken } from "@/lib/auth";

export type LoginInput = { email: string; password: string };

export type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  tenant: string | null;
  is_staff: boolean;
  is_active: boolean;
  effective_permissions: string[];
  created_at: string;
  updated_at: string;
};

export async function login(input: LoginInput): Promise<User> {
  const { data: pair } = await http.post<{ access: string; refresh: string }>(
    "/api/v1/auth/token",
    input
  );
  setTokens(pair);
  return fetchMe();
}

export async function fetchMe(): Promise<User> {
  const { data } = await http.get<User>("/api/v1/auth/me");
  return data;
}

export async function refresh(): Promise<{ access: string; refresh?: string }> {
  const refreshToken = getRefreshToken();
  const { data } = await http.post<{ access: string; refresh?: string }>(
    "/api/v1/auth/refresh",
    { refresh: refreshToken }
  );
  return data;
}

export type ChangePasswordInput = {
  old_password: string;
  new_password1: string;
  new_password2: string;
};

export async function changePassword(payload: ChangePasswordInput): Promise<void> {
  await http.post("/api/v1/auth/change-password", payload);
}

export function logout(): void {
  clearTokens();
}
