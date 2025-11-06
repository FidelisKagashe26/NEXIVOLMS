import { http } from "@/lib/http";
import type { Paginated, Branch } from "@/lib/types";

export type BranchInput = { name: string; code: string };

export async function listBranches(params?: { search?: string; page?: number; limit?: number; ordering?: string; }) {
  const { data } = await http.get<Paginated<Branch>>("/api/v1/branches/", { params });
  return data;
}

export async function getBranch(id: string) {
  const { data } = await http.get<Branch>(`/api/v1/branches/${id}/`);
  return data;
}

export async function createBranch(body: BranchInput) {
  // tenant itawekwa na backend kwa current user
  const { data } = await http.post<Branch>("/api/v1/branches/", body);
  return data;
}

export async function updateBranch(id: string, body: Partial<BranchInput>) {
  const { data } = await http.patch<Branch>(`/api/v1/branches/${id}/`, body);
  return data;
}

export async function deleteBranch(id: string) {
  await http.delete(`/api/v1/branches/${id}/`);
}
