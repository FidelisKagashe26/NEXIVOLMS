// src/features/products/loanProducts/api.ts
import api from '../../../lib/axios';
import type {
  LoanProductDTO,
  LoanProductCreate,
  LoanProductUpdate,
} from './types';
import type { InterestMethod, PeriodUnit, DayCount } from '../../../types/enums';

export type ListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
  interest_method?: InterestMethod; // FLAT | REDUCING
  period_unit?: PeriodUnit;         // WEEK | MONTH
  day_count?: DayCount;             // ACTUAL_365 | 30_360
};

type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

// Local helper to build query strings
function toQuery(params: ListParams = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ''
  );
  if (!entries.length) return '';
  const q = new URLSearchParams();
  for (const [k, v] of entries) q.set(k, String(v));
  return `?${q.toString()}`;
}

export async function listLoanProducts(
  params: ListParams = {}
): Promise<Paginated<LoanProductDTO>> {
  const res = await api.get<Paginated<LoanProductDTO> | LoanProductDTO[]>(
    '/api/v1/products/loan-products/' + toQuery(params)
  );
  const data = res.data;
  // Fallback if backend returns a bare array
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data };
  }
  return data;
}

export async function getLoanProduct(id: string): Promise<LoanProductDTO> {
  const res = await api.get<LoanProductDTO>(`/api/v1/products/loan-products/${id}/`);
  return res.data;
}

export async function createLoanProduct(
  payload: LoanProductCreate
): Promise<LoanProductDTO> {
  const res = await api.post<LoanProductDTO>(`/api/v1/products/loan-products/`, payload);
  return res.data;
}

export async function updateLoanProduct(
  id: string,
  payload: LoanProductUpdate
): Promise<LoanProductDTO> {
  const res = await api.put<LoanProductDTO>(`/api/v1/products/loan-products/${id}/`, payload);
  return res.data;
}

export async function deleteLoanProduct(id: string): Promise<void> {
  await api.delete(`/api/v1/products/loan-products/${id}/`);
}

export async function previewLoanProduct(id: string): Promise<LoanProductDTO> {
  const res = await api.get<LoanProductDTO>(`/api/v1/products/loan-products/${id}/preview/`);
  return res.data;
}
