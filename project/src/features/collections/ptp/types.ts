import type { BaseEntity, UUID, Paginated } from '../../../types/common';

export type PTPStatus = 'OPEN' | 'KEPT' | 'BROKEN' | 'CANCELLED';

export interface PromiseToPayDTO extends BaseEntity {
  loan: UUID;
  expected_date: string; // YYYY-MM-DD
  status: PTPStatus;
  note?: string | null;
}

export interface PromiseToPayCreate {
  loan: UUID;
  expected_date: string; // YYYY-MM-DD
  status?: PTPStatus;    // default OPEN on backend
  note?: string | null;
}

export type PromiseToPayUpdate = Partial<PromiseToPayCreate>;
export type PromiseToPayPage = Paginated<PromiseToPayDTO>;
