import api from '../../lib/axios';

export async function exportFull() {
  const res = await api.get('/api/v1/exports/full', { responseType: 'blob' });
  return res.data;
}
export async function exportTenant(id: string) {
  const res = await api.get(`/api/v1/exports/tenant/${id}`, { responseType: 'blob' });
  return res.data;
}
export async function exportGroup(id: string) {
  const res = await api.get(`/api/v1/exports/group/${id}`, { responseType: 'blob' });
  return res.data;
}
export async function exportClient(id: string) {
  const res = await api.get(`/api/v1/exports/client/${id}`, { responseType: 'blob' });
  return res.data;
}
