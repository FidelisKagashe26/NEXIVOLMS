export type UsersPermissionBrief = {
  id: number;
  app_label: string;
  model: string;
  codename: string;
  name: string;
};

export type Role = {
  id: string;
  tenant?: string | null;
  name: string;
  permissions: string[];
  dj_permissions?: UsersPermissionBrief[];
  created_at?: string;
  updated_at?: string;
};

export type PaginatedRoleList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Role[];
};
