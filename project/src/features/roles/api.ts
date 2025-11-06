// src/features/roles/api.ts
import api from "@/lib/axios";
import type { Role, PaginatedRoleList, UsersPermissionBrief } from "./types";

export type ListRolesParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

export type AvailablePermission = string | UsersPermissionBrief;
export type RolesCatalog = { global: Role[]; tenant: Role[] };

function isArray<T>(x: unknown): x is T[] {
  return Array.isArray(x);
}
function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}
function hasResults<T>(x: unknown): x is { results: T[] } {
  return isObject(x) && isArray((x as { results?: unknown }).results);
}
function hasPermissionsShape(x: unknown): x is { permissions: AvailablePermission[] } {
  return isObject(x) && isArray((x as { permissions?: unknown }).permissions);
}
function isCatalogShape(x: unknown): x is RolesCatalog {
  if (!isObject(x)) return false;
  const o = x as { global?: unknown; tenant?: unknown };
  const okGlobal = o.global === undefined || Array.isArray(o.global);
  const okTenant = o.tenant === undefined || Array.isArray(o.tenant);
  return okGlobal && okTenant;
}

/** Standard paginated roles list (used by legacy pages / search). */
export async function listRoles(params: ListRolesParams = {}): Promise<PaginatedRoleList> {
  const { data } = await api.get<PaginatedRoleList | Role[]>("/api/v1/roles/", { params });
  return isArray<Role>(data)
    ? { count: data.length, next: null, previous: null, results: data }
    : (data as PaginatedRoleList);
}

export async function getRole(id: string): Promise<Role> {
  const { data } = await api.get<Role>(`/api/v1/roles/${id}/`);
  return data;
}

export type CreateRoleBody = Partial<Role> & {
  name: string;
  permissions?: string[];
  dj_permission_ids?: number[];
};

export async function createRole(payload: CreateRoleBody): Promise<Role> {
  const { data } = await api.post<Role>("/api/v1/roles/", payload);
  return data;
}

export type UpdateRoleBody = Partial<Role> & {
  name?: string;
  permissions?: string[];
  dj_permission_ids?: number[];
};

export async function updateRole(id: string, payload: UpdateRoleBody): Promise<Role> {
  const { data } = await api.put<Role>(`/api/v1/roles/${id}/`, payload);
  return data;
}

export async function deleteRole(id: string): Promise<void> {
  await api.delete(`/api/v1/roles/${id}/`);
}

/** Flexible: backend may return `string[]` or `UsersPermissionBrief[]`, optionally wrapped. */
export async function getAvailablePermissions(): Promise<AvailablePermission[]> {
  const { data } = await api.get<unknown>("/api/v1/roles/available-permissions/");
  if (isArray<AvailablePermission>(data)) return data;
  if (hasPermissionsShape(data)) return data.permissions;
  if (hasResults<AvailablePermission>(data)) return data.results;
  return [];
}

/**
 * Role catalog:
 * - Preferred: { global: Role[], tenant: Role[] }
 * - Fallbacks: Role[]   OR   { results: Role[] }
 */
export async function getRolesCatalog(): Promise<RolesCatalog> {
  const { data } = await api.get<unknown>("/api/v1/roles/catalog/");
  if (isCatalogShape(data)) {
    return {
      global: Array.isArray((data as RolesCatalog).global) ? (data as RolesCatalog).global : [],
      tenant: Array.isArray((data as RolesCatalog).tenant) ? (data as RolesCatalog).tenant : [],
    };
  }
  if (isArray<Role>(data)) return { global: data, tenant: [] };
  if (hasResults<Role>(data)) return { global: (data as { results: Role[] }).results, tenant: [] };
  return { global: [], tenant: [] };
}
