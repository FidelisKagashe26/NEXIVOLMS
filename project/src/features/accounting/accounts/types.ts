// src/features/accounting/accounts/types.ts
import type { BaseEntity, Paginated } from "../../../types/common";

/* Ikiwa una shared enum tayari, unaweza ku-import.
   Vinginevyo union hii ina-compatibility na form yako (ASSET..EXPENSE). */
export type AccountType = "ASSET" | "LIABILITY" | "EQUITY" | "INCOME" | "EXPENSE";

export type ListParams = {
  search?: string;
  page?: number;
  limit?: number;
  ordering?: string;
};

export interface GLAccountDTO extends BaseEntity {
  code: string;
  name: string;
  type: AccountType;
  is_contra: boolean;
  parent_code?: string | null;
  // ruhusu extra fields zisizo breaking
  [k: string]: unknown;
}

export interface GLAccountCreate {
  code: string;
  name: string;
  type: AccountType;
  is_contra?: boolean;
  parent_code?: string | null;
}

export type GLAccountUpdate = Partial<GLAccountCreate>;
export type GLAccountPage = Paginated<GLAccountDTO>;
