export type User = {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  tenant?: string | null; // readOnly on API; we won't send
  role?: string | null;   // role id (uuid)
  is_active?: boolean;
  is_staff?: boolean;     // readOnly
  effective_permissions?: string[]; // readOnly
  created_at?: string;
  updated_at?: string;
};
export type PaginatedUserList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: User[];
};
