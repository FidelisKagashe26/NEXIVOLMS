import { api } from '../../lib/axios'
import type { ClientDTO, ClientPage, ClientCreate, ClientUpdate } from './types'

const BASE = '/api/v1/clients/'

export async function listClients(params: { page?: number; page_size?: number } = {}): Promise<ClientPage> {
  const { data } = await api.get<ClientPage>(BASE, { params })
  return data
}

export async function getClient(id: string): Promise<ClientDTO> {
  const { data } = await api.get<ClientDTO>(`${BASE}${id}/`)
  return data
}

export async function createClient(payload: ClientCreate): Promise<ClientDTO> {
  const { data } = await api.post<ClientDTO>(BASE, payload)
  return data
}

export async function updateClient(id: string, payload: ClientUpdate): Promise<ClientDTO> {
  const { data } = await api.patch<ClientDTO>(`${BASE}${id}/`, payload)
  return data
}

export async function deleteClient(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
