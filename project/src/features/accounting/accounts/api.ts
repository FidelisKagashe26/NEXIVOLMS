import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function listGLAccounts(params: any = {}) {
  const res = await api.get('/api/v1/accounting/gl-accounts/' + qs(params));
  return res.data;
}
export async function getGLAccount(id: string) {
  const res = await api.get(`/api/v1/accounting/gl-accounts/${id}/`);
  return res.data;
}
export async function createGLAccount(body: any) {
  const res = await api.post(`/api/v1/accounting/gl-accounts/`, body);
  return res.data;
}
export async function updateGLAccount(id: string, body: any) {
  const res = await api.put(`/api/v1/accounting/gl-accounts/${id}/`, body);
  return res.data;
}
export async function deleteGLAccount(id: string) {
  await api.delete(`/api/v1/accounting/gl-accounts/${id}/`);
}
