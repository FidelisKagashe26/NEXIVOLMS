import { api } from '../../lib/axios'
import type { Paginated } from '../../types/common'
import type { RoleDTO, RoleCreate, RoleUpdate } from './types'

const BASE = '/api/v1/roles/'

export async function listRoles(params: { page?: number; page_size?: number } = {}): Promise<Paginated<RoleDTO>> {
  const { data } = await api.get<Paginated<RoleDTO>>(BASE, { params })
  return data
}

export async function getRole(id: string): Promise<RoleDTO> {
  const { data } = await api.get<RoleDTO>(`${BASE}${id}/`)
  return data
}

export async function createRole(payload: RoleCreate): Promise<RoleDTO> {
  const { data } = await api.post<RoleDTO>(BASE, payload)
  return data
}

export async function updateRole(id: string, payload: RoleUpdate): Promise<RoleDTO> {
  const { data } = await api.patch<RoleDTO>(`${BASE}${id}/`, payload)
  return data
}

export async function deleteRole(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
