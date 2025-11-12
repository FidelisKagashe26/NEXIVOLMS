// src/components/layout/Sidebar/types.ts
import type { ReactNode } from "react";

export type MenuItem = {
  label: string;
  i18nKey?: string;
  to?: string;
  icon?: ReactNode;
  perm?: string;
  children?: MenuItem[];
};
