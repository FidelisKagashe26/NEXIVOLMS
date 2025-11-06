import { http } from "@/lib/http";
import type { Paginated, Role, PermissionBrief } from "@/lib/types";

export type RoleInput = {
  name: string;
  permissions?: string[];     // micro-perms
  dj_permission_ids?: number[];
};

export async function listRoles(params?: { search?: string; page?: number; limit?: number; ordering?: string; }) {
  const { data } = await http.get<Paginated<Role>>("/api/v1/roles/", { params });
  return data;
}

export async function getRole(id: string) {
  const { data } = await http.get<Role>(`/api/v1/roles/${id}/`);
  return data;
}

export async function createRole(body: RoleInput) {
  // Non-superuser → backend ita-set tenant=current
  const { data } = await http.post<Role>("/api/v1/roles/", body);
  return data;
}

export async function updateRole(id: string, body: Partial<RoleInput>) {
  const { data } = await http.patch<Role>(`/api/v1/roles/${id}/`, body);
  return data;
}

export async function deleteRole(id: string) {
  await http.delete(`/api/v1/roles/${id}/`);
}

export async function availablePermissions() {
  const { data } = await http.get<PermissionBrief[]>("/api/v1/roles/available-permissions/");
  return data;
}

export async function roleCatalog() {
  const { data } = await http.get<{ global: Role[]; tenant: Role[] }>("/api/v1/roles/catalog/");
  return data;
}
