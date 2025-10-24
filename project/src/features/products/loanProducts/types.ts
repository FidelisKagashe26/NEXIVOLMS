import type { BaseEntity } from '../../../types/common'
import type { InterestMethod, PeriodUnit, DayCount } from '../../../types/enums'

export interface LoanProductDTO extends BaseEntity {
  name: string
  code: string
  interest_method: InterestMethod
  interest_rate_apy: string         // decimal as string
  period_unit: PeriodUnit
  min_term?: number
  max_term?: number
  grace_principal?: number
  grace_interest?: number
  day_count?: DayCount
  notes?: string
  tenant?: string
}

export interface LoanProductCreate {
  name: string
  code: string
  interest_method: InterestMethod
  interest_rate_apy: string
  period_unit: PeriodUnit
  min_term?: number
  max_term?: number
  grace_principal?: number
  grace_interest?: number
  day_count?: DayCount
  notes?: string
}

export type LoanProductUpdate = Partial<LoanProductCreate>
