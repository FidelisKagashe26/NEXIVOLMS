import { qs } from '../../api/http';
import api from '../../lib/axios';

export async function listGroups(params: any = {}) {
  const res = await api.get('/api/v1/groups/' + qs(params));
  return res.data;
}
export async function getGroup(id: string) {
  const res = await api.get(`/api/v1/groups/${id}/`);
  return res.data;
}
export async function createGroup(body: any) {
  const res = await api.post(`/api/v1/groups/`, body);
  return res.data;
}
export async function updateGroup(id: string, body: any) {
  const res = await api.put(`/api/v1/groups/${id}/`, body);
  return res.data;
}
export async function deleteGroup(id: string) {
  await api.delete(`/api/v1/groups/${id}/`);
}
