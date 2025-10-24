import type { BaseEntity, Paginated } from '../../../types/common'

export type CRBProvider = 'CREDITINFO' | 'DNB'
export type CRBBatchStatus = string // keep flexible to match backend values

export interface CRBBatchDTO extends BaseEntity {
  provider: CRBProvider
  as_of: string   // date
  status: CRBBatchStatus
  record_count: number
  file?: string | null   // download URL if present
  errors?: unknown
}

export type CRBBatchPage = Paginated<CRBBatchDTO>

export interface CRBBatchCreate {
  provider: CRBProvider
  as_of: string
  file?: File | null
}
