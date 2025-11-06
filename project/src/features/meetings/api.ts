import { qs } from '../../api/http';
import api from '../../lib/axios';

export async function listMeetings(params: any = {}) {
  const res = await api.get('/api/v1/meetings/' + qs(params));
  return res.data;
}
export async function getMeeting(id: string) {
  const res = await api.get(`/api/v1/meetings/${id}/`);
  return res.data;
}
export async function createMeeting(body: any) {
  const res = await api.post(`/api/v1/meetings/`, body);
  return res.data;
}
export async function updateMeeting(id: string, body: any) {
  const res = await api.put(`/api/v1/meetings/${id}/`, body);
  return res.data;
}
export async function deleteMeeting(id: string) {
  await api.delete(`/api/v1/meetings/${id}/`);
}
