import type { BaseEntity, UUID } from '../../types/common'

export interface ClientDocumentDTO extends BaseEntity {
  client: UUID
  title: string
  doc_type: string
  file?: string | null // URL or filename returned by backend (readOnly)
  notes?: string | null
}

export interface ClientDocumentListParams {
  page?: number
  page_size?: number
  client?: UUID
  search?: string
}

export interface ClientDocumentPayload {
  client: UUID
  title: string
  doc_type: string
  file?: File | null
  notes?: string | null
}
