import { api } from '../../../lib/axios'
import type { Paginated } from '../../../types/common'
import type { ProductFeeDTO, ProductFeeCreate, ProductFeeUpdate } from './types'

const BASE = '/api/v1/product-fees/'

export async function listProductFees(productId: string, params: { page?: number; page_size?: number } = {}): Promise<Paginated<ProductFeeDTO>> {
  const { data } = await api.get<Paginated<ProductFeeDTO>>(BASE, { params: { ...params, product: productId } })
  return data
}
export async function createProductFee(productId: string, payload: ProductFeeCreate): Promise<ProductFeeDTO> {
  const { data } = await api.post<ProductFeeDTO>(BASE, { ...payload, product: productId })
  return data
}
export async function getProductFee(id: string): Promise<ProductFeeDTO> {
  const { data } = await api.get<ProductFeeDTO>(`${BASE}${id}/`)
  return data
}
export async function updateProductFee(id: string, payload: ProductFeeUpdate): Promise<ProductFeeDTO> {
  const { data } = await api.patch<ProductFeeDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteProductFee(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
