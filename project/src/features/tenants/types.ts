// src/features/tenants/types.ts

export type Tenant = {
  id: string;
  name: string;
  code: string;
  primary_color?: string;
  secondary_color?: string;
  sender_id?: string | null;
  logo?: string | null;
  logo_url?: string | null;
  can_edit?: boolean;          
  created_at?: string;
  updated_at?: string;
};

export type PaginatedTenantList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Tenant[];
};

export type TenantDTO = Tenant;

export type TenantUpdatePayload = Partial<{
  name: string;              
  code: string;               
  sender_id: string;
  primary_color: string;
  secondary_color: string;
  logo: File | null;       
}>;
