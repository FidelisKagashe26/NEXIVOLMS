// src/features/users/api.ts
import api from "../../lib/axios";
import type { User, PaginatedUserList } from "./types";

// Local querystring builder (no external import needed)
function qs(params: {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
} = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const usp = new URLSearchParams();
  for (const [k, v] of entries) usp.append(k, String(v));
  return `?${usp.toString()}`;
}

export async function listUsers(params: {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
} = {}) {
  const res = await api.get("/api/v1/users/" + qs(params));
  const d = res.data;
  // Some backends return a plain array; normalize to paginated shape
  if (Array.isArray(d)) {
    const results = d as User[];
    return { count: results.length, next: null, previous: null, results } as PaginatedUserList;
  }
  return d as PaginatedUserList;
}

export async function getUser(id: string) {
  const res = await api.get(`/api/v1/users/${id}/`);
  return res.data as User;
}

export async function createUser(payload: Pick<User, "email"> & Partial<User>) {
  // Non-superusers: backend will attach current tenant; superusers may pass tenant explicitly
  const res = await api.post("/api/v1/users/", payload);
  return res.data as User;
}

export async function updateUser(id: string, payload: Partial<User>) {
  const res = await api.put(`/api/v1/users/${id}/`, payload);
  return res.data as User;
}

export async function deleteUser(id: string) {
  await api.delete(`/api/v1/users/${id}/`);
}

export async function getEffectivePerms(id: string): Promise<string[]> {
  const res = await api.get(`/api/v1/users/${id}/effective-perms/`);
  // Backend may return { permissions: [...] } or a full user with effective_permissions
  const data = res.data as { permissions?: unknown } | User;
  if ("permissions" in data && Array.isArray(data.permissions)) {
    return data.permissions as string[];
  }
  if (Array.isArray((data as User).effective_permissions)) {
    return (data as User).effective_permissions as string[];
  }
  return [];
}

// Convenience helpers for pages
export async function assignUserTenant(id: string, tenantId: string | null) {
  return updateUser(id, { tenant: tenantId } as Partial<User>);
}

export async function setUserPassword(
  id: string,
  body: { new_password1: string; new_password2: string }
): Promise<void> {
  // Backend returns 204 No Content
  await api.post(`/api/v1/users/${id}/set-password/`, body);
}
