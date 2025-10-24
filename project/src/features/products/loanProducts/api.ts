import { api } from '../../../lib/axios'
import type { Paginated } from '../../../types/common'
import type { LoanProductDTO, LoanProductCreate, LoanProductUpdate } from './types'

const BASE = '/api/v1/loan-products/'

export async function listLoanProducts(params: { page?: number; page_size?: number; search?: string } = {}): Promise<Paginated<LoanProductDTO>> {
  const { data } = await api.get<Paginated<LoanProductDTO>>(BASE, { params })
  return data
}
export async function getLoanProduct(id: string): Promise<LoanProductDTO> {
  const { data } = await api.get<LoanProductDTO>(`${BASE}${id}/`)
  return data
}
export async function createLoanProduct(payload: LoanProductCreate): Promise<LoanProductDTO> {
  const { data } = await api.post<LoanProductDTO>(BASE, payload)
  return data
}
export async function updateLoanProduct(id: string, payload: LoanProductUpdate): Promise<LoanProductDTO> {
  const { data } = await api.patch<LoanProductDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteLoanProduct(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
