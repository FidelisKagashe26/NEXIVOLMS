import type { BaseEntity, UUID, Paginated } from '../../types/common';

// Match OpenAPI enum exactly
export type ClientDocType = 'NIDA' | 'TIN_CERT' | 'PHOTO' | 'AGREEMENT' | 'OTHER';

export interface ClientDocumentDTO extends BaseEntity {
  client: UUID;
  title: string;
  doc_type: ClientDocType;
  file?: string | null;   // URL/filename returned by backend
  notes?: string | null;
}

export interface ClientDocumentListParams {
  page?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  client?: UUID;
  doc_type?: ClientDocType;
}

export interface ClientDocumentPayload {
  client: UUID;
  title: string;
  doc_type: ClientDocType;
  notes?: string | null;
  file?: File | null;     // when sending, use multipart
}

export type ClientDocumentPage = Paginated<ClientDocumentDTO>;
