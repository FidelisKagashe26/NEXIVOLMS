import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function listTemplates(params: any = {}) {
  const res = await api.get('/api/v1/notifications/templates/' + qs(params));
  return res.data;
}
export async function getTemplate(id: string) {
  const res = await api.get(`/api/v1/notifications/templates/${id}/`);
  return res.data;
}
export async function createTemplate(body: any) {
  const res = await api.post(`/api/v1/notifications/templates/`, body);
  return res.data;
}
export async function updateTemplate(id: string, body: any) {
  const res = await api.put(`/api/v1/notifications/templates/${id}/`, body);
  return res.data;
}
export async function deleteTemplate(id: string) {
  await api.delete(`/api/v1/notifications/templates/${id}/`);
}
