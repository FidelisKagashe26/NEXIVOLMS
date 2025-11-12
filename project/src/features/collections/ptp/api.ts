import api from '../../../lib/axios';
import type { PromiseToPayDTO, PromiseToPayPage, PromiseToPayCreate, PromiseToPayUpdate, PTPStatus } from './types';

const BASE = '/api/v1/collections/ptp/';

export type ListPTPParams = {
  page?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  expected_date?: string; // YYYY-MM-DD
  loan?: string;          // UUID
  status?: PTPStatus;
};

export async function listPTP(params: ListPTPParams = {}): Promise<PromiseToPayPage> {
  const { data } = await api.get<PromiseToPayPage>(BASE, { params });
  return data;
}

export async function getPTP(id: string): Promise<PromiseToPayDTO> {
  const { data } = await api.get<PromiseToPayDTO>(`${BASE}${id}/`);
  return data;
}

export async function createPTP(payload: PromiseToPayCreate): Promise<PromiseToPayDTO> {
  const { data } = await api.post<PromiseToPayDTO>(BASE, payload);
  return data;
}

export async function updatePTP(id: string, payload: PromiseToPayUpdate): Promise<PromiseToPayDTO> {
  const { data } = await api.patch<PromiseToPayDTO>(`${BASE}${id}/`, payload);
  return data;
}

export async function deletePTP(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`);
}

export async function markPTP(id: string, payload: { status: PTPStatus }): Promise<PromiseToPayDTO> {
  const { data } = await api.post<PromiseToPayDTO>(`${BASE}${id}/mark/`, payload);
  return data;
}
