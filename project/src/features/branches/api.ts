// features/branches/api.ts
import api from "../../lib/axios";
import type {
  Branch,
  BranchCreate,
  BranchUpdate,
  BranchListParams,
  PaginatedBranchList,
} from "./types";

// Local QS helper — haina dependency ya nje
function qs(params: BranchListParams = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const q = new URLSearchParams();
  for (const [k, v] of entries) {
    q.set(k, String(v));
  }
  return `?${q.toString()}`;
}

export async function listBranches(
  params: BranchListParams = {}
): Promise<PaginatedBranchList> {
  const { data } = await api.get<PaginatedBranchList | Branch[]>(
    "/api/v1/branches/" + qs(params)
  );
  // Backend anaweza kurudisha array moja kwa moja au paginated
  if (Array.isArray(data)) {
    const results = data as Branch[];
    return { count: results.length, next: null, previous: null, results };
  }
  return data as PaginatedBranchList;
}

export async function getBranch(id: string): Promise<Branch> {
  const { data } = await api.get<Branch>(`/api/v1/branches/${id}/`);
  return data;
}

export async function createBranch(payload: BranchCreate): Promise<Branch> {
  const { data } = await api.post<Branch>("/api/v1/branches/", payload);
  return data;
}

export async function updateBranch(
  id: string,
  payload: BranchUpdate
): Promise<Branch> {
  const { data } = await api.put<Branch>(`/api/v1/branches/${id}/`, payload);
  return data;
}

export async function patchBranch(
  id: string,
  payload: BranchUpdate
): Promise<Branch> {
  const { data } = await api.patch<Branch>(`/api/v1/branches/${id}/`, payload);
  return data;
}

export async function deleteBranch(id: string): Promise<void> {
  await api.delete(`/api/v1/branches/${id}/`);
}
