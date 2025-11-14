// src/features/tenants/api.ts
import api from "@/lib/axios";
import type { TenantDTO, PaginatedTenantList, TenantUpdatePayload } from "./types";

/** Husaidia kusoma HTTP status kutoka kwa error ya Axios bila kutumia `any` */
function extractHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null) {
    const maybe = err as { response?: { status?: number } };
    return maybe.response?.status;
  }
  return undefined;
}

export type ListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

function toQS(params: ListParams = {}): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  if (!entries.length) return "";
  const q = new URLSearchParams();
  for (const [k, v] of entries) {
    if (Array.isArray(v)) v.forEach((x) => q.append(k, String(x)));
    else q.append(k, String(v));
  }
  return `?${q.toString()}`;
}

/** Superuser list (tenant admin atapata 403 hapa, tumia /me kwao) */
export async function listTenants(params: ListParams = {}): Promise<PaginatedTenantList> {
  const qs = toQS(params);
  const { data } = await api.get<PaginatedTenantList | TenantDTO[]>(`/api/v1/tenants/${qs}`);
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data };
  }
  return data;
}

export async function listTenantsArray(params: ListParams = {}): Promise<TenantDTO[]> {
  const page = await listTenants(params);
  return page.results;
}

export async function getTenant(id: string): Promise<TenantDTO> {
  const { data } = await api.get<TenantDTO>(`/api/v1/tenants/${id}/`);
  return data;
}

export async function getMyTenant(): Promise<TenantDTO> {
  const { data } = await api.get<TenantDTO>("/api/v1/tenants/me/");
  return data;
}

export async function createTenant(
  payload: Pick<TenantDTO, "name" | "code"> & Partial<Omit<TenantDTO, "id" | "name" | "code">>
): Promise<TenantDTO> {
  const { data } = await api.post<TenantDTO>("/api/v1/tenants/", payload);
  return data;
}

/** PATCH; ikiona logo ni File ⇒ acha Axios aweke boundary (usiweke Content-Type mwenyewe) */
export async function updateTenant(id: string, body: TenantUpdatePayload): Promise<TenantDTO> {
  const isFile = body.logo instanceof File;

  if (isFile) {
    const fd = new FormData();
    if (body.name !== undefined) fd.append("name", body.name);
    if (body.code !== undefined) fd.append("code", body.code);
    if (body.sender_id !== undefined) fd.append("sender_id", body.sender_id);
    if (body.primary_color !== undefined) fd.append("primary_color", body.primary_color);
    if (body.secondary_color !== undefined) fd.append("secondary_color", body.secondary_color);
    if (body.logo) fd.append("logo", body.logo);

    const { data } = await api.patch<TenantDTO>(`/api/v1/tenants/${id}/`, fd);
    return data;
  }

  const { data } = await api.patch<TenantDTO>(`/api/v1/tenants/${id}/`, {
    name: body.name,
    code: body.code,
    sender_id: body.sender_id,
    primary_color: body.primary_color,
    secondary_color: body.secondary_color,
  });
  return data;
}

export async function deleteTenant(id: string): Promise<void> {
  await api.delete(`/api/v1/tenants/${id}/`);
}

/** ==== Superuser platform helpers ==== */
export async function getPlatformTenant(): Promise<TenantDTO> {
  const { data } = await api.get<TenantDTO>("/api/v1/tenants/platform/");
  return data;
}

export async function updatePlatformTenant(body: TenantUpdatePayload): Promise<TenantDTO> {
  const isFile = body.logo instanceof File;
  if (isFile) {
    const fd = new FormData();
    if (body.name !== undefined) fd.append("name", body.name);
    if (body.sender_id !== undefined) fd.append("sender_id", body.sender_id);
    if (body.primary_color !== undefined) fd.append("primary_color", body.primary_color);
    if (body.secondary_color !== undefined) fd.append("secondary_color", body.secondary_color);
    if (body.logo) fd.append("logo", body.logo);
    const { data } = await api.patch<TenantDTO>("/api/v1/tenants/platform/", fd);
    return data;
  }
  const { data } = await api.patch<TenantDTO>("/api/v1/tenants/platform/", {
    name: body.name,
    sender_id: body.sender_id,
    primary_color: body.primary_color,
    secondary_color: body.secondary_color,
  });
  return data;
}

/** Smart: jaribu /me, ukipata 404 → rudi /platform (superuser) */
export async function getMeOrPlatform(): Promise<TenantDTO> {
  try {
    const { data } = await api.get<TenantDTO>("/api/v1/tenants/me/");
    return data;
  } catch (e: unknown) {
    const st = extractHttpStatus(e);
    if (st === 404) {
      return await getPlatformTenant();
    }
    throw e;
  }
}

export type { TenantDTO, PaginatedTenantList, TenantUpdatePayload } from "./types";
