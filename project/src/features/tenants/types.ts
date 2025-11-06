// src/features/tenants/types.ts
export type Tenant = {
  id: string;
  name: string;
  code: string;
  primary_color?: string;
  secondary_color?: string;
  sender_id?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type PaginatedTenantList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Tenant[];
};
