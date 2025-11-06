export type UUID = string;

export interface Tenant {
  id: UUID;
  name: string;
  code: string;
  primary_color?: string;
  secondary_color?: string;
}

export interface User {
  id: UUID;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  tenant: UUID | null;
  role: UUID | null;
  is_active: boolean;
  is_staff: boolean;
  created_at: string;
  updated_at: string;
  effective_permissions?: string[];
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
