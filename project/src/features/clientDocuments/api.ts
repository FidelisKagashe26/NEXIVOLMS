import { api } from '../../lib/axios'
import type { Paginated } from '../../types/common'
import type {
  ClientDocumentDTO,
  ClientDocumentListParams,
  ClientDocumentPayload,
} from './types'

const BASE = 'api/v1/client-documents/'

function toFormData(payload: ClientDocumentPayload): FormData {
  const fd = new FormData()
  fd.set('client', payload.client)
  fd.set('title', payload.title)
  fd.set('doc_type', payload.doc_type)
  if (payload.notes != null) fd.set('notes', payload.notes)
  if (payload.file instanceof File) fd.set('file', payload.file)
  return fd
}

export async function listClientDocuments(
  params: ClientDocumentListParams = {}
): Promise<Paginated<ClientDocumentDTO>> {
  const { data } = await api.get<Paginated<ClientDocumentDTO>>(BASE, { params })
  return data
}

export async function getClientDocument(id: string): Promise<ClientDocumentDTO> {
  const { data } = await api.get<ClientDocumentDTO>(`${BASE}${id}/`)
  return data
}

export async function createClientDocument(
  payload: ClientDocumentPayload
): Promise<ClientDocumentDTO> {
  const { data } = await api.post<ClientDocumentDTO>(BASE, toFormData(payload), {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateClientDocument(
  id: string,
  payload: Partial<ClientDocumentPayload>
): Promise<ClientDocumentDTO> {
  // PATCH; allow updating without re-uploading file
  const fd = new FormData()
  if (payload.client) fd.set('client', payload.client)
  if (payload.title != null) fd.set('title', payload.title)
  if (payload.doc_type != null) fd.set('doc_type', payload.doc_type)
  if (payload.notes != null) fd.set('notes', payload.notes)
  if (payload.file instanceof File) fd.set('file', payload.file)

  const { data } = await api.patch<ClientDocumentDTO>(`${BASE}${id}/`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteClientDocument(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
