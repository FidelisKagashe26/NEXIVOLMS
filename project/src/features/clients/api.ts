import api from "../../lib/axios";
import type { ClientDTO, ClientPage, ClientCreate, ClientUpdate } from "./types";

/** List params matching your OpenAPI */
export type ListParams = {
  page?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  client_type?: 'PERSON' | 'BUSINESS';
  gender?: 'M' | 'F' | 'O';
  risk_level?: 'LOW' | 'MEDIUM' | 'HIGH';
  region?: string;
  district?: string;
  branch?: string;          // UUID
  is_active?: boolean;
};

/** Build querystring but we’ll let axios handle params normally in calls below if needed */
function toQS(params: Record<string, unknown> = {}): string {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    usp.append(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

/** List clients (typed) */
export async function listClients<T = ClientDTO>(params: ListParams = {}): Promise<ClientPage & { results: T[] }> {
  const { data } = await api.get<ClientPage & { results: T[] }>(`/api/v1/clients/${toQS(params)}`);
  return data;
}

/** Get single client */
export async function getClient<T = ClientDTO>(id: string): Promise<T> {
  const { data } = await api.get<T>(`/api/v1/clients/${id}/`);
  return data;
}

/** Create client */
export async function createClient<TRes = ClientDTO>(body: ClientCreate): Promise<TRes> {
  const { data } = await api.post<TRes>(`/api/v1/clients/`, body);
  return data;
}

/** Update client (PUT) */
export async function updateClient<TRes = ClientDTO>(id: string, body: ClientUpdate | ClientCreate): Promise<TRes> {
  const { data } = await api.put<TRes>(`/api/v1/clients/${id}/`, body);
  return data;
}

/** Delete client */
export async function deleteClient(id: string): Promise<void> {
  await api.delete(`/api/v1/clients/${id}/`);
}
