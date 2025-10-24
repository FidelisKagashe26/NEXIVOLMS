import { api } from '../../../lib/axios'
import type { CRBBatchDTO, CRBBatchPage, CRBBatchCreate } from './types'

const BASE = '/api/v1/crb-batches/'

export async function listCRBBatches(params: { page?: number; page_size?: number } = {}): Promise<CRBBatchPage> {
  const { data } = await api.get<CRBBatchPage>(BASE, { params })
  return data
}

export async function getCRBBatch(id: string): Promise<CRBBatchDTO> {
  const { data } = await api.get<CRBBatchDTO>(`${BASE}${id}/`)
  return data
}

export async function createCRBBatch(payload: CRBBatchCreate): Promise<CRBBatchDTO> {
  const form = new FormData()
  form.append('provider', payload.provider)
  form.append('as_of', payload.as_of)
  if (payload.file) form.append('file', payload.file)
  const { data } = await api.post<CRBBatchDTO>(BASE, form, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data
}
