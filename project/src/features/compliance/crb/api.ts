import api from '../../../lib/axios';
import type {
  CRBBatchDTO,
  CRBBatchPage,
  CRBBatchCreate,
  CRBBatchListParams,
} from './types';

const BASE = '/api/v1/compliance/crb/batches/';

function toFormData(payload: CRBBatchCreate): FormData {
  const fd = new FormData();
  fd.set('provider', payload.provider);
  fd.set('as_of', payload.as_of);
  if (payload.file) fd.set('file', payload.file);
  return fd;
}

export async function listCRBBatches(params: CRBBatchListParams = {}): Promise<CRBBatchPage> {
  const { data } = await api.get<CRBBatchPage>(BASE, { params });
  return data;
}

export async function getCRBBatch(id: string): Promise<CRBBatchDTO> {
  const { data } = await api.get<CRBBatchDTO>(`${BASE}${id}/`);
  return data;
}

export async function createCRBBatch(payload: CRBBatchCreate): Promise<CRBBatchDTO> {
  const { data } = await api.post<CRBBatchDTO>(BASE, toFormData(payload), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function generateBatch(id: string): Promise<CRBBatchDTO> {
  const { data } = await api.post<CRBBatchDTO>(`${BASE}${id}/generate/`, {}); // body not required
  return data;
}

export async function submitBatch(id: string): Promise<CRBBatchDTO> {
  const { data } = await api.post<CRBBatchDTO>(`${BASE}${id}/submit/`, {}); // body not required
  return data;
}

// API returns CRBBatch payload; if your backend sends a file, it should be a URL inside `.file`
export async function downloadBatch(id: string): Promise<CRBBatchDTO> {
  const { data } = await api.get<CRBBatchDTO>(`${BASE}${id}/download/`);
  return data;
}
