import { api } from '../../lib/axios'
import type { Paginated } from '../../types/common'
import type { UserDTO, UserCreate, UserUpdate } from './types'

const BASE = '/api/v1/users/'

export async function listUsers(params: { page?: number; page_size?: number; search?: string } = {}): Promise<Paginated<UserDTO>> {
  const { data } = await api.get<Paginated<UserDTO>>(BASE, { params })
  return data
}

export async function getUser(id: string): Promise<UserDTO> {
  const { data } = await api.get<UserDTO>(`${BASE}${id}/`)
  return data
}

export async function createUser(payload: UserCreate): Promise<UserDTO> {
  const { data } = await api.post<UserDTO>(BASE, payload)
  return data
}

export async function updateUser(id: string, payload: UserUpdate): Promise<UserDTO> {
  const { data } = await api.patch<UserDTO>(`${BASE}${id}/`, payload)
  return data
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
