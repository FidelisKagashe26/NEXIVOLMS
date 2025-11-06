export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type PermissionBrief = {
  id: number;
  app_label: string;
  model: string;
  codename: string;
  name: string;
};

export type Role = {
  id: string;
  tenant: string | null;
  name: string;
  permissions: string[];     // micro-perms
  dj_permissions: PermissionBrief[];
  created_at: string;
  updated_at: string;
};

export type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  tenant: string | null;
  role: string | null;       // role id
  is_active: boolean;
  is_staff: boolean;
  created_at: string;
  updated_at: string;
  effective_permissions?: string[];
};

export type Branch = {
  id: string;
  tenant: string;
  name: string;
  code: string;
  created_at: string;
  updated_at: string;
};
