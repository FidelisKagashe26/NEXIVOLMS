import { api } from '../../../lib/axios'
import type { Paginated } from '../../../types/common'
import type { ProductPenaltyDTO, ProductPenaltyCreate, ProductPenaltyUpdate } from './types'

const BASE = '/api/v1/product-penalties/'

export async function listProductPenalties(productId: string, params: { page?: number; page_size?: number } = {}): Promise<Paginated<ProductPenaltyDTO>> {
  const { data } = await api.get<Paginated<ProductPenaltyDTO>>(BASE, { params: { ...params, product: productId } })
  return data
}
export async function createProductPenalty(productId: string, payload: ProductPenaltyCreate): Promise<ProductPenaltyDTO> {
  const { data } = await api.post<ProductPenaltyDTO>(BASE, { ...payload, product: productId })
  return data
}
export async function getProductPenalty(id: string): Promise<ProductPenaltyDTO> {
  const { data } = await api.get<ProductPenaltyDTO>(`${BASE}${id}/`)
  return data
}
export async function updateProductPenalty(id: string, payload: ProductPenaltyUpdate): Promise<ProductPenaltyDTO> {
  const { data } = await api.patch<ProductPenaltyDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteProductPenalty(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
