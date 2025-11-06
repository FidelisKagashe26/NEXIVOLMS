// src/api/users.ts
import api from "@/lib/axios";

export type UUID = string;

export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type User = {
  id: UUID;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  tenant: UUID | null;
  role?: UUID | null;
  is_active: boolean;
  is_staff: boolean;
  created_at: string;
  updated_at: string;
};

export type ListUsersParams = {
  page?: number;
  search?: string;
  ordering?: string;
  limit?: number;
};

export async function listUsers(params: ListUsersParams = {}): Promise<Page<User>> {
  const { data } = await api.get<Page<User>>("/api/v1/users/", { params });
  return data;
}

export async function getUser(id: UUID): Promise<User> {
  const { data } = await api.get<User>(`/api/v1/users/${id}/`);
  return data;
}

export type CreateUserPayload = Pick<User, "email"> &
  Partial<Pick<User, "first_name" | "last_name" | "phone" | "tenant" | "role" | "is_active">>;

export async function createUser(payload: CreateUserPayload): Promise<User> {
  // Non-superusers: backend will set tenant from auth context/header.
  const { data } = await api.post<User>("/api/v1/users/", payload);
  return data;
}

export type UpdateUserPayload = Partial<
  Pick<User, "email" | "first_name" | "last_name" | "phone" | "tenant" | "role" | "is_active">
>;

export async function updateUser(id: UUID, payload: UpdateUserPayload): Promise<User> {
  const { data } = await api.patch<User>(`/api/v1/users/${id}/`, payload);
  return data;
}

export async function assignUserTenant(id: UUID, tenantId: UUID | null): Promise<User> {
  return updateUser(id, { tenant: tenantId });
}

export async function deleteUser(id: UUID): Promise<void> {
  await api.delete(`/api/v1/users/${id}/`);
}

export type AdminSetPasswordBody = { new_password1: string; new_password2: string };

export async function adminSetPassword(id: UUID, body: AdminSetPasswordBody): Promise<void> {
  // Backend returns 204; schema sometimes shows 200—accept both.
  await api.post(`/api/v1/users/${id}/set-password/`, body, {
    validateStatus: (s) => s === 200 || s === 204,
  });
}

export type EffectivePermsResponse = { permissions: string[] };

export async function fetchEffectivePerms(id: UUID): Promise<string[]> {
  const { data } = await api.get<EffectivePermsResponse>(`/api/v1/users/${id}/effective-perms/`);
  return data.permissions ?? [];
}
