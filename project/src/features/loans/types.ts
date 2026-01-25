import type { BaseEntity, UUID } from '../../types/common';

export type LoanStatus = "DRAFT" | "APPROVED" | "DISBURSED" | "CLOSED" | "WRITTEN_OFF";

export interface GuarantorshipDTO extends BaseEntity {
  guarantor: UUID;
  guarantor_name?: string;
  amount: string;
}

export interface LoanDTO extends BaseEntity {
  code: string;
  status: LoanStatus;
  tenant?: UUID | null;
  branch: UUID | null;
  client: UUID | null;
  group: UUID | null;
  product: UUID;
  principal: string;      // decimal string
  term: number;           // number of periods
  start_date: string | null;
  interest_method?: string;
  interest_rate_apy?: string;
  period_unit?: string;
  day_count?: string;
  applied_on?: string;
  approved_on?: string | null;
  disbursed_on?: string | null;
  closed_on?: string | null;
  total_principal?: string;
  total_interest?: string;
  total_fees?: string;
  total_penalty?: string;
  total_due?: string;
  total_paid?: string;
  guarantorships?: GuarantorshipDTO[];
}

export interface LoanCreate {
  code?: string;
  branch: UUID | null;
  client: UUID | null;
  group: UUID | null;
  product: UUID;
  principal: string;
  term: number;
  start_date: string | null;
  guarantors?: UUID[];
}

export type LoanUpdate = Partial<LoanCreate>;

export interface ScheduleItemDTO extends BaseEntity {
  period: number;
  due_date: string;
  principal_due: string;
  interest_due: string;
  fees_due: string;
  penalty_due: string;
  principal_paid: string;
  interest_paid: string;
  fees_paid: string;
  penalty_paid: string;
  total_due: string;
  total_paid: string;
  is_paid: boolean;
}

export type ArrearsItem = {
  loan_id: UUID;
  loan_code: string;
  client: string;
  period: number;
  due_date: string;
  dpd: number;
  outstanding: {
    principal: string;
    interest: string;
    fees: string;
    penalty: string;
  };
  total_outstanding: string;
};

export type ApprovePayload = { start_date?: string };
export type DisbursePayload = { amount: string; channel?: string; reference?: string };
export type RepayPayload = { amount: string; paid_at?: string; note?: string };

/** Paginated helper for react-query pages */
export type PaginatedLoanList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: LoanDTO[];
};
