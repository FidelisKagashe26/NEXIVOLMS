import api from '../../../lib/axios';
import type { WriteOffDTO, WriteOffPage, WriteOffCreate, WriteOffUpdate } from './types';

const BASE = '/api/v1/collections/writeoff/';

export type ListWriteOffParams = {
  page?: number;
  limit?: number;
  ordering?: string;
  happened_on?: string; // YYYY-MM-DD
  loan?: string;        // UUID
};

export async function listWriteOffs(params: ListWriteOffParams = {}): Promise<WriteOffPage> {
  const { data } = await api.get<WriteOffPage>(BASE, { params });
  return data;
}

export async function getWriteOff(id: string): Promise<WriteOffDTO> {
  const { data } = await api.get<WriteOffDTO>(`${BASE}${id}/`);
  return data;
}

export async function createWriteOff(payload: WriteOffCreate): Promise<WriteOffDTO> {
  const { data } = await api.post<WriteOffDTO>(BASE, payload);
  return data;
}

export async function updateWriteOff(id: string, payload: WriteOffUpdate): Promise<WriteOffDTO> {
  const { data } = await api.patch<WriteOffDTO>(`${BASE}${id}/`, payload);
  return data;
}

export async function deleteWriteOff(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`);
}
