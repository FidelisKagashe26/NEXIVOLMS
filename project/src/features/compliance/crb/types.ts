import type { BaseEntity, Paginated } from '../../../types/common';

export type CRBProvider = 'CREDITINFO' | 'DNB';

// Keep flexible but include common statuses you may use in UI
export type CRBBatchStatus =
  | 'NEW'
  | 'GENERATED'
  | 'SUBMITTED'
  | 'COMPLETED'
  | 'FAILED'
  | string;

export interface CRBBatchDTO extends BaseEntity {
  provider: CRBProvider;
  as_of: string;           // YYYY-MM-DD
  status: CRBBatchStatus;
  record_count: number;
  file?: string | null;    // download URL if present
  errors?: unknown;
}

export type CRBBatchPage = Paginated<CRBBatchDTO>;

export interface CRBBatchCreate {
  provider: CRBProvider;
  as_of: string;   // date
  file?: File | null;
}

export interface CRBBatchListParams {
  page?: number;
  limit?: number;
  ordering?: string;
  search?: string;
}
