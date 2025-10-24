import { api } from '../../../lib/axios'
import type { GLAccountDTO, GLAccountCreate, GLAccountUpdate, GLAccountPage } from './types'

const BASE = '/api/v1/gl-accounts/'

export async function listGLAccounts(params: { page?: number; page_size?: number; search?: string } = {}): Promise<GLAccountPage> {
  const { data } = await api.get<GLAccountPage>(BASE, { params })
  return data
}
export async function getGLAccount(id: string): Promise<GLAccountDTO> {
  const { data } = await api.get<GLAccountDTO>(`${BASE}${id}/`)
  return data
}
export async function createGLAccount(payload: GLAccountCreate): Promise<GLAccountDTO> {
  const { data } = await api.post<GLAccountDTO>(BASE, payload)
  return data
}
export async function updateGLAccount(id: string, payload: GLAccountUpdate): Promise<GLAccountDTO> {
  const { data } = await api.patch<GLAccountDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteGLAccount(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
