import { api } from '../../lib/axios'
import type { Paginated } from '../../types/common'
import type { TenantDTO, TenantCreate, TenantUpdate } from './types'

const BASE = '/api/v1/tenants/'

export async function listTenants(params: { page?: number; page_size?: number; search?: string } = {}): Promise<Paginated<TenantDTO>> {
  const { data } = await api.get<Paginated<TenantDTO>>(BASE, { params })
  return data
}
export async function getTenant(id: string): Promise<TenantDTO> {
  const { data } = await api.get<TenantDTO>(`${BASE}${id}/`)
  return data
}
export async function createTenant(payload: TenantCreate): Promise<TenantDTO> {
  const { data } = await api.post<TenantDTO>(BASE, payload)
  return data
}
export async function updateTenant(id: string, payload: TenantUpdate): Promise<TenantDTO> {
  const { data } = await api.patch<TenantDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteTenant(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
