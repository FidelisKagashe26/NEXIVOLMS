// src/features/tenants/api.ts
import api from "@/lib/axios";
import type { Tenant, PaginatedTenantList } from "./types";

export type ListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

// Build querystring (haina deps za nje)
function toQS(params: ListParams = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const q = new URLSearchParams();
  for (const [k, v] of entries) {
    if (Array.isArray(v)) v.forEach((x) => q.append(k, String(x)));
    else q.append(k, String(v));
  }
  return `?${q.toString()}`;
}

/**
 * Orodha ya tenants (paginated).
 * Backend anaweza kurudisha array tupu ya objects bila pagination—tunaiwrap.
 */
export async function listTenants(
  params: ListParams = {}
): Promise<PaginatedTenantList> {
  const { data } = await api.get<PaginatedTenantList | Tenant[]>(
    `/api/v1/tenants/${toQS(params)}`
  );
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data };
  }
  return data as PaginatedTenantList;
}

/** Convenience: zirudishe moja kwa moja kama `Tenant[]` */
export async function listTenantsArray(params: ListParams = {}): Promise<Tenant[]> {
  const page = await listTenants(params);
  return page.results;
}

export async function getTenant(id: string): Promise<Tenant> {
  const { data } = await api.get<Tenant>(`/api/v1/tenants/${id}/`);
  return data;
}

export async function createTenant(
  payload: Pick<Tenant, "name" | "code"> &
    Partial<Omit<Tenant, "id" | "name" | "code">>
): Promise<Tenant> {
  const { data } = await api.post<Tenant>("/api/v1/tenants/", payload);
  return data;
}

export async function updateTenant(
  id: string,
  payload: Partial<Omit<Tenant, "id" | "created_at" | "updated_at">>
): Promise<Tenant> {
  const { data } = await api.put<Tenant>(`/api/v1/tenants/${id}/`, payload);
  return data;
}

export async function deleteTenant(id: string): Promise<void> {
  await api.delete(`/api/v1/tenants/${id}/`);
}

// Re-export types to avoid import confusion in pages:
export type { Tenant, PaginatedTenantList } from "./types";
