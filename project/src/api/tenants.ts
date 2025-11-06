// src/api/tenants.ts
import { http } from "@/lib/http";

export type Tenant = {
  id: string;
  name: string;
  code: string;
  primary_color?: string;
  secondary_color?: string;
  sender_id?: string;
};

export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export async function listTenants(): Promise<Tenant[]> {
  const { data } = await http.get<Page<Tenant>>("/api/v1/tenants/");
  return data.results ?? [];
}
