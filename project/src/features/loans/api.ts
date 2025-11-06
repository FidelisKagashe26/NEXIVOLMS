import api from '../../lib/axios';

/** Helper ya kujenga querystring bila qs */
function toQuery(params?: Record<string, unknown>): string {
  const p = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      // ruhusu array
      if (Array.isArray(v)) v.forEach(item => p.append(k, String(item)));
      else p.append(k, String(v));
    });
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** ===== Types za params (lightweight) ===== */
export type LoanListParams = {
  page?: number;
  search?: string;
  status?: string;   // optional – kama API yako ina filter ya status
  branch?: string;   // branch id (UUID string)
};

export async function listLoans(params: LoanListParams = {}) {
  const res = await api.get(`/api/v1/loans/${toQuery(params)}`);
  return res.data;
}

export async function getLoan(id: string) {
  const res = await api.get(`/api/v1/loans/${id}/`);
  return res.data;
}

export async function createLoan(body: unknown) {
  const res = await api.post(`/api/v1/loans/`, body);
  return res.data;
}

export async function updateLoan(id: string, body: unknown) {
  const res = await api.put(`/api/v1/loans/${id}/`, body);
  return res.data;
}

export async function deleteLoan(id: string) {
  await api.delete(`/api/v1/loans/${id}/`);
}

/** Schedule ya mkopo mmoja */
export async function getSchedule(id: string) {
  const res = await api.get(`/api/v1/loans/${id}/schedule/`);
  return res.data;
}

/** Arrears listing (global) */
export async function getArrears(params: Record<string, unknown> = {}) {
  const res = await api.get(`/api/v1/loans/arrears/${toQuery(params)}`);
  return res.data;
}

/** Accrue penalties (global) */
export async function accruePenalties(as_of?: string) {
  const url = `/api/v1/loans/penalties/accrue/${as_of ? `?as_of=${encodeURIComponent(as_of)}` : ''}`;
  const res = await api.post(url);
  return res.data;
}

/** Optional: actions kwa loan moja (kama API yako inazo) */
export async function approveLoan(id: string, payload: unknown = {}) {
  const res = await api.post(`/api/v1/loans/${id}/approve/`, payload);
  return res.data;
}
export async function disburseLoan(id: string, payload: { happened_on: string; amount?: string }) {
  const res = await api.post(`/api/v1/loans/${id}/disburse/`, payload);
  return res.data;
}
export async function repayLoan(id: string, payload: { happened_on: string; amount: string }) {
  const res = await api.post(`/api/v1/loans/${id}/repay/`, payload);
  return res.data;
}
