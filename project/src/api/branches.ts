import http from "./http";
import { Paginated } from "./common";

export type Branch = {
  id: string;
  tenant: string;
  name: string;
  code: string;
  created_at: string;
  updated_at: string;
};

export async function listBranches(params?: { page?: number; search?: string; ordering?: string }): Promise<Paginated<Branch>> {
  const { data } = await http.get<Paginated<Branch>>("/api/v1/branches/", { params });
  return data;
}

export async function getBranch(id: string): Promise<Branch> {
  const { data } = await http.get<Branch>(`/api/v1/branches/${id}/`);
  return data;
}

export type BranchInput = Pick<Branch, "name" | "code">;

export async function createBranch(input: BranchInput): Promise<Branch> {
  const { data } = await http.post<Branch>("/api/v1/branches/", input);
  return data;
}

export async function updateBranch(id: string, input: Partial<BranchInput>): Promise<Branch> {
  const { data } = await http.patch<Branch>(`/api/v1/branches/${id}/`, input);
  return data;
}

export async function deleteBranch(id: string): Promise<void> {
  await http.delete(`/api/v1/branches/${id}/`);
}
