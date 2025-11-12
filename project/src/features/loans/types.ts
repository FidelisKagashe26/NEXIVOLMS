import type { BaseEntity, UUID } from '../../types/common';

export interface LoanDTO extends BaseEntity {
  code: string;
  branch: UUID | null;
  client: UUID | null;
  group: UUID | null;
  product: UUID;
  principal: string;      // decimal string
  term: number;           // number of periods
  start_date: string | null;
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

//export interface ApprovePayload { /* for future use */ }
export interface DisbursePayload { happened_on: string; amount?: string }
export interface RepayPayload { happened_on: string; amount: string }

/** Paginated helper for react-query pages */
export type PaginatedLoanList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: LoanDTO[];
};


// // src/features/loans/types.ts
// import type { BaseEntity, UUID } from '../../types/common';

// export interface LoanDTO extends BaseEntity {
//   code: string;
//   branch: UUID | null;
//   client: UUID | null;
//   group: UUID | null;
//   product: UUID;
//   principal: string;      // decimal string
//   term: number;           // number of periods
//   start_date: string | null;
// }

// export interface LoanCreate {
//   code?: string;
//   branch: UUID | null;
//   client: UUID | null;
//   group: UUID | null;
//   product: UUID;
//   principal: string;
//   term: number;
//   start_date: string | null;
//   guarantors?: UUID[];
// }

// export type LoanUpdate = Partial<LoanCreate>;

// export interface ScheduleItemDTO extends BaseEntity {
//   period: number;
//   due_date: string;
//   principal_due: string;
//   interest_due: string;
//   fees_due: string;
//   penalty_due: string;
//   principal_paid: string;
//   interest_paid: string;
//   fees_paid: string;
//   penalty_paid: string;
//   total_due: string;
//   total_paid: string;
//   is_paid: boolean;
// }

// /** Approve haina body: ruhusu ONLY {} */
// export type ApprovePayload = Record<string, never>;

// export type DisbursePayload = { happened_on: string; amount?: string };
// export type RepayPayload = { happened_on: string; amount: string };

// // src/features/loans/api.ts (badilisha saini ya approveLoan tu)
// import type { ApprovePayload, DisbursePayload, RepayPayload } from './types';

// // ...
// export async function approveLoan(id: string, payload: ApprovePayload = {}) {
//   const res = await api.post(`/api/v1/loans/${id}/approve/`, payload);
//   return res.data;
// }
// export async function disburseLoan(id: string, payload: DisbursePayload) {
//   const res = await api.post(`/api/v1/loans/${id}/disburse/`, payload);
//   return res.data;
// }
// export async function repayLoan(id: string, payload: RepayPayload) {
//   const res = await api.post(`/api/v1/loans/${id}/repay/`, payload);
//   return res.data;
// }
