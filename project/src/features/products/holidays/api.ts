// src/features/products/holidays/api.ts
import api from '../../../lib/axios';
import type { HolidayDTO, HolidayCreate, HolidayUpdate } from './types';

type ListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

// Local helper: builds ?key=value&... only for defined params
function toQuery(params: ListParams = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ''
  );
  if (!entries.length) return '';
  const q = new URLSearchParams();
  for (const [k, v] of entries) {
    q.set(k, String(v));
  }
  return `?${q.toString()}`;
}

export async function listHolidays(
  params: ListParams = {}
): Promise<Paginated<HolidayDTO>> {
  const res = await api.get<Paginated<HolidayDTO> | HolidayDTO[]>(
    '/api/v1/products/holidays/' + toQuery(params)
  );
  const data = res.data;
  // Fallback if backend returns a bare array
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data };
  }
  return data;
}

export async function getHoliday(id: string): Promise<HolidayDTO> {
  const res = await api.get<HolidayDTO>(`/api/v1/products/holidays/${id}/`);
  return res.data;
}

export async function createHoliday(payload: HolidayCreate): Promise<HolidayDTO> {
  const res = await api.post<HolidayDTO>(`/api/v1/products/holidays/`, payload);
  return res.data;
}

export async function updateHoliday(
  id: string,
  payload: HolidayUpdate
): Promise<HolidayDTO> {
  const res = await api.put<HolidayDTO>(`/api/v1/products/holidays/${id}/`, payload);
  return res.data;
}

export async function deleteHoliday(id: string): Promise<void> {
  await api.delete(`/api/v1/products/holidays/${id}/`);
}
