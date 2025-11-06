// src/services/auth.ts
import { http } from "@/lib/http";
import { setTokens, clearTokens } from "@/lib/auth";

export type Me = {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  tenant?: string | null;
  is_superuser?: boolean;
  effective_permissions?: string[];
};

export async function login(email: string, password: string) {
  // Backend: /api/v1/auth/token -> { access, refresh }
  const { data } = await http.post("/api/v1/auth/token", { email, password });
  setTokens({ access: data.access, refresh: data.refresh });
  return data as { access: string; refresh: string };
}

export async function fetchMe(): Promise<Me> {
  const { data } = await http.get("/api/v1/auth/me");
  return data as Me;
}

export async function logout() {
  clearTokens();
}
