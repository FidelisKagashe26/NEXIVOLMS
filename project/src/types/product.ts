export type UUID = string;

export type InterestMethodEnum = 'FLAT' | 'REDUCING';
export type PeriodUnitEnum = 'WEEK' | 'MONTH';
export type DayCountEnum = 'ACTUAL_365' | '30_360';

export interface ProductFee {
  id: UUID;
  product: UUID;
  name: string;
  amount_type: 'FIXED' | 'PCT_PRINCIPAL';
  amount: string; // decimal as string
  timing: 'UPFRONT' | 'EACH_INSTALLMENT';
  created_at: string;
  updated_at: string;
}

export interface ProductPenalty {
  id: UUID;
  product: UUID;
  name: string;
  per_diem_pct: string; // decimal as string e.g. "0.001"
  cap_pct_of_outstanding?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoanProduct {
  id: UUID;
  name: string;
  code: string;
  interest_method: InterestMethodEnum;
  interest_rate_apy: string; // decimal as string
  period_unit: PeriodUnitEnum;
  min_term?: number;
  max_term?: number;
  grace_principal?: number;
  grace_interest?: number;
  day_count: DayCountEnum;
  notes?: string;
  tenant: UUID;
  fees: ProductFee[];
  penalties: ProductPenalty[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedLoanProductList {
  count: number;
  next: string | null;
  previous: string | null;
  results: LoanProduct[];
}
