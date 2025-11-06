// features/branches/types.ts
import type { BaseEntity } from "../../types/common";

export interface BranchDTO extends BaseEntity {
  id: string;
  name: string;
  code: string;
  tenant?: string | null;
  created_at?: string;
  updated_at?: string;
}

// Alias ya urahisi:
export type Branch = BranchDTO;

export interface BranchCreate {
  name: string;
  code: string;
  // tenant huja auto kwa backend ya multi-tenant; acha kama unahitaji:
  tenant?: string | null;
}

export type BranchUpdate = Partial<BranchCreate>;

export type BranchListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type PaginatedBranchList = Paginated<Branch>;
