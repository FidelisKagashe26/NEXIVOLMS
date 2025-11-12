// src/features/accounting/journals/types.ts
import type { BaseEntity, UUID, Paginated } from "../../../types/common";

export type ListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

export interface JournalLineDTO extends BaseEntity {
  account: UUID | string;
  debit: string;
  credit: string;
  memo?: string | null;
}

export interface JournalEntryDTO extends BaseEntity {
  happened_on: string;   // YYYY-MM-DD
  reference?: string | null;
  memo?: string | null;
  lines: JournalLineDTO[];
}

export interface JournalLineCreate {
  account: UUID | string;
  debit?: string;
  credit?: string;
  memo?: string;
}

export interface JournalEntryCreate {
  happened_on: string;
  reference?: string;
  memo?: string;
  lines: JournalLineCreate[];
}

export type JournalEntryPage = Paginated<JournalEntryDTO>;
