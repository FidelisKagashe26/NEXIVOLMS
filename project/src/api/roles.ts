// src/api/roles.ts
import api from "@/lib/axios";

export type UUID = string;

export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type PermissionBrief = {
  id: number;
  app_label: string;
  model: string;
  codename: string;
  name: string;
};

export type Role = {
  id: UUID;
  tenant: UUID | null;
  name: string;
  permissions: string[];
  dj_permissions?: PermissionBrief[]; // read-only on GET
  created_at: string;
  updated_at: string;
};

export type RoleCreatePayload = {
  name: string;
  tenant?: UUID | null;          // superuser pekee
  permissions?: string[];
  dj_permission_ids?: number[];  // write-only
};

export type RoleUpdatePayload = Partial<RoleCreatePayload>;

export type ListRolesParams = {
  page?: number;
  search?: string;
  ordering?: string;
  limit?: number;
};

export async function listRoles(params: ListRolesParams = {}): Promise<Page<Role>> {
  const { data } = await api.get<Page<Role>>("/api/v1/roles/", { params });
  return data;
}

export async function getRole(id: UUID): Promise<Role> {
  const { data } = await api.get<Role>(`/api/v1/roles/${id}/`);
  return data;
}

export async function createRole(payload: RoleCreatePayload): Promise<Role> {
  const { data } = await api.post<Role>("/api/v1/roles/", payload);
  return data;
}

export async function updateRole(id: UUID, payload: RoleUpdatePayload): Promise<Role> {
  const { data } = await api.patch<Role>(`/api/v1/roles/${id}/`, payload);
  return data;
}

export async function deleteRole(id: UUID): Promise<void> {
  await api.delete(`/api/v1/roles/${id}/`);
}

export async function listAvailablePermissions(): Promise<PermissionBrief[]> {
  const { data } = await api.get<PermissionBrief[]>("/api/v1/roles/available-permissions/");
  return data;
}

export async function fetchRoleCatalog(): Promise<{ global: Role[]; tenant: Role[] }> {
  const { data } = await api.get<{ global: Role[]; tenant: Role[] }>("/api/v1/roles/catalog/");
  return data;
}
