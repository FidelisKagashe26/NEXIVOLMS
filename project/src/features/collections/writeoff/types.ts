import type { BaseEntity, UUID, Paginated } from '../../../types/common';

export interface WriteOffDTO extends BaseEntity {
  loan: UUID;
  happened_on: string; // YYYY-MM-DD
  reason?: string | null;
}

export interface WriteOffCreate {
  loan: UUID;
  happened_on: string; // YYYY-MM-DD
  reason?: string | null;
}

export type WriteOffUpdate = Partial<WriteOffCreate>;
export type WriteOffPage = Paginated<WriteOffDTO>;
