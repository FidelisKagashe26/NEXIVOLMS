import type { BaseEntity } from '../../../types/common'

export interface ProductPenaltyDTO extends BaseEntity {
  product: string
  name: string
  per_diem_pct: string                // e.g. "0.001" for 0.1%/day
  cap_pct_of_outstanding?: string | null
}

export interface ProductPenaltyCreate {
  name: string
  per_diem_pct: string
  cap_pct_of_outstanding?: string | null
}

export type ProductPenaltyUpdate = Partial<ProductPenaltyCreate>
