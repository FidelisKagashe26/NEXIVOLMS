import api from '../../../lib/axios';
import type { ProductFeeCreate, ProductFeeUpdate, ProductFeeDTO, FeeTiming } from './types';
import type { AmountType } from '../../../types/enums';

export type FeeListParams = {
  page?: number;
  search?: string;
  amount_type?: AmountType;     // 'FIXED' | 'PCT_PRINCIPAL'
  timing?: FeeTiming;           // 'UPFRONT' | 'EACH_INSTALLMENT'
};

export type PaginatedFeeList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ProductFeeDTO[];
};

export async function listProductFees(
  productId: string,
  params: FeeListParams = {}
): Promise<PaginatedFeeList> {
  const { data } = await api.get<PaginatedFeeList>('/api/v1/products/fees/', {
    params: { product: productId, ...params },
  });
  return data;
}

export async function getProductFee(id: string): Promise<ProductFeeDTO> {
  const { data } = await api.get<ProductFeeDTO>(`/api/v1/products/fees/${id}/`);
  return data;
}

export async function createProductFee(
  productId: string,
  body: ProductFeeCreate
): Promise<ProductFeeDTO> {
  const { data } = await api.post<ProductFeeDTO>('/api/v1/products/fees/', {
    ...body,
    product: productId,
  });
  return data;
}

export async function updateProductFee(
  id: string,
  body: ProductFeeUpdate
): Promise<ProductFeeDTO> {
  const { data } = await api.put<ProductFeeDTO>(`/api/v1/products/fees/${id}/`, body);
  return data;
}

export async function deleteProductFee(id: string): Promise<void> {
  await api.delete(`/api/v1/products/fees/${id}/`);
}
