import { http } from "@/lib/http";
import type { Paginated, User } from "@/lib/types";

export type UserInput = Partial<Pick<User, "email"|"first_name"|"last_name"|"phone"|"role"|"is_active">>;

export async function listUsers(params?: { search?: string; page?: number; limit?: number; ordering?: string; }) {
  const { data } = await http.get<Paginated<User>>("/api/v1/users/", { params });
  return data;
}

export async function getUser(id: string) {
  const { data } = await http.get<User>(`/api/v1/users/${id}/`);
  return data;
}

export async function createUser(body: UserInput) {
  // NB: usitume tenant; backend ita-set tenant ya current user
  const { data } = await http.post<User>("/api/v1/users/", body);
  return data;
}

export async function updateUser(id: string, body: UserInput) {
  const { data } = await http.patch<User>(`/api/v1/users/${id}/`, body);
  return data;
}

export async function deleteUser(id: string) {
  await http.delete(`/api/v1/users/${id}/`);
}

export async function getUserEffectivePerms(id: string) {
  const { data } = await http.get<{ permissions: string[] }>(`/api/v1/users/${id}/effective-perms/`);
  return data.permissions;
}
