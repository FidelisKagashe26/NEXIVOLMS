// src/features/clients/api.ts
import api from "../../lib/axios";

export type ListParams = Record<string, string | number | boolean | undefined | null>;

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

function toQS(params: ListParams = {}): string {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    usp.append(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

/** List clients (generic T ili u-type kule unakotumia) */
export async function listClients<T = unknown>(params: ListParams = {}): Promise<Paginated<T>> {
  const res = await api.get<Paginated<T>>(`/api/v1/clients/${toQS(params)}`);
  return res.data;
}

/** Get single client */
export async function getClient<T = unknown>(id: string): Promise<T> {
  const res = await api.get<T>(`/api/v1/clients/${id}/`);
  return res.data;
}

/** Create client */
export async function createClient<TBody extends object, TRes = unknown>(body: TBody): Promise<TRes> {
  const res = await api.post<TRes>(`/api/v1/clients/`, body);
  return res.data;
}

/** Update client (PUT) */
export async function updateClient<TBody extends object, TRes = unknown>(
  id: string,
  body: TBody
): Promise<TRes> {
  const res = await api.put<TRes>(`/api/v1/clients/${id}/`, body);
  return res.data;
}

/** Delete client */
export async function deleteClient(id: string): Promise<void> {
  await api.delete(`/api/v1/clients/${id}/`);
}
