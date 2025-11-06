import api from '../../../lib/axios';
import type { ProductPenaltyCreate, ProductPenaltyUpdate, ProductPenaltyDTO } from './types';

export type PenaltyListParams = {
  page?: number;
  search?: string;
};

export type PaginatedPenaltyList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ProductPenaltyDTO[];
};

export async function listProductPenalties(
  productId: string,
  params: PenaltyListParams = {}
): Promise<PaginatedPenaltyList> {
  const { data } = await api.get<PaginatedPenaltyList>('/api/v1/products/penalties/', {
    params: { product: productId, ...params },
  });
  return data;
}

export async function getProductPenalty(id: string): Promise<ProductPenaltyDTO> {
  const { data } = await api.get<ProductPenaltyDTO>(`/api/v1/products/penalties/${id}/`);
  return data;
}

export async function createProductPenalty(
  productId: string,
  body: ProductPenaltyCreate
): Promise<ProductPenaltyDTO> {
  const { data } = await api.post<ProductPenaltyDTO>('/api/v1/products/penalties/', {
    ...body,
    product: productId,
  });
  return data;
}

export async function updateProductPenalty(
  id: string,
  body: ProductPenaltyUpdate
): Promise<ProductPenaltyDTO> {
  const { data } = await api.put<ProductPenaltyDTO>(`/api/v1/products/penalties/${id}/`, body);
  return data;
}

export async function deleteProductPenalty(id: string): Promise<void> {
  await api.delete(`/api/v1/products/penalties/${id}/`);
}
