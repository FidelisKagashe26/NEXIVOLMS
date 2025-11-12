// src/features/accounting/accounts/api.ts
import api from "../../../lib/axios";
import type { GLAccountDTO, GLAccountCreate, GLAccountUpdate, GLAccountPage, ListParams } from "./types";

/** Local qs builder (hakuna import ya nje) */
function qs(params: ListParams = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const usp = new URLSearchParams();
  for (const [k, v] of entries) usp.append(k, String(v));
  return `?${usp.toString()}`;
}

/** GET /api/v1/accounting/accounts/ */
export async function listGLAccounts(params: ListParams = {}): Promise<GLAccountPage> {
  const res = await api.get("/api/v1/accounting/accounts/" + qs(params));
  const d = res.data;
  if (Array.isArray(d)) {
    return { count: d.length, next: null, previous: null, results: d as GLAccountDTO[] };
  }
  return d as GLAccountPage;
}

/** GET /api/v1/accounting/accounts/{id}/ */
export async function getGLAccount(id: string): Promise<GLAccountDTO> {
  const res = await api.get(`/api/v1/accounting/accounts/${id}/`);
  return res.data as GLAccountDTO;
}

/** POST /api/v1/accounting/accounts/ */
export async function createGLAccount(body: GLAccountCreate): Promise<GLAccountDTO> {
  const res = await api.post(`/api/v1/accounting/accounts/`, body);
  return res.data as GLAccountDTO;
}

/** PUT /api/v1/accounting/accounts/{id}/ */
export async function updateGLAccount(id: string, body: GLAccountUpdate): Promise<GLAccountDTO> {
  const res = await api.put(`/api/v1/accounting/accounts/${id}/`, body);
  return res.data as GLAccountDTO;
}

/** PATCH /api/v1/accounting/accounts/{id}/ — optional helper */
export async function patchGLAccount(id: string, body: Partial<GLAccountUpdate>): Promise<GLAccountDTO> {
  const res = await api.patch(`/api/v1/accounting/accounts/${id}/`, body);
  return res.data as GLAccountDTO;
}

/** DELETE /api/v1/accounting/accounts/{id}/ */
export async function deleteGLAccount(id: string): Promise<void> {
  await api.delete(`/api/v1/accounting/accounts/${id}/`);
}

/** POST /api/v1/accounting/accounts/bootstrap/ */
export async function bootstrapGLAccounts(payload: Record<string, unknown> = {}): Promise<GLAccountDTO> {
  const res = await api.post(`/api/v1/accounting/accounts/bootstrap/`, payload);
  return res.data as GLAccountDTO;
}
