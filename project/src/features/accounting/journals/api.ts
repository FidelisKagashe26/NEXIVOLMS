import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function listJournals(params: any = {}) {
  const res = await api.get('/api/v1/accounting/journals/' + qs(params));
  return res.data;
}
export async function getJournal(id: string) {
  const res = await api.get(`/api/v1/accounting/journals/${id}/`);
  return res.data;
}
export async function createJournal(body: any) {
  const res = await api.post(`/api/v1/accounting/journals/`, body);
  return res.data;
}
