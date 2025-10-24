import { api } from '../../lib/axios'
import type { Paginated } from '../../types/common'
import type { BranchDTO, BranchCreate, BranchUpdate } from './types'

const BASE = '/api/v1/branches/'

export async function listBranches(params: { page?: number; page_size?: number; search?: string } = {}): Promise<Paginated<BranchDTO>> {
  const { data } = await api.get<Paginated<BranchDTO>>(BASE, { params })
  return data
}
export async function getBranch(id: string): Promise<BranchDTO> {
  const { data } = await api.get<BranchDTO>(`${BASE}${id}/`)
  return data
}
export async function createBranch(payload: BranchCreate): Promise<BranchDTO> {
  const { data } = await api.post<BranchDTO>(BASE, payload)
  return data
}
export async function updateBranch(id: string, payload: BranchUpdate): Promise<BranchDTO> {
  const { data } = await api.patch<BranchDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteBranch(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
