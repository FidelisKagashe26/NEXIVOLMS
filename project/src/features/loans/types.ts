import type { BaseEntity, UUID } from '../../types/common'

export interface LoanDTO extends BaseEntity {
  code: string
  branch: UUID | null
  client: UUID | null
  group: UUID | null
  product: UUID
  principal: string      // decimal string
  term: number           // number of periods
  start_date: string | null
}

export interface LoanCreate {
  code?: string
  branch: UUID | null
  client: UUID | null
  group: UUID | null
  product: UUID
  principal: string
  term: number
  start_date: string | null
  guarantors?: UUID[]
}

export type LoanUpdate = Partial<LoanCreate>

export interface ScheduleItemDTO extends BaseEntity {
  period: number
  due_date: string
  principal_due: string
  interest_due: string
  fees_due: string
  penalty_due: string
  principal_paid: string
  interest_paid: string
  fees_paid: string
  penalty_paid: string
  total_due: string
  total_paid: string
  is_paid: boolean
}

export interface ApprovePayload { /* placeholder for future fields */ }
export interface DisbursePayload { happened_on: string; amount?: string }
export interface RepayPayload { happened_on: string; amount: string }
