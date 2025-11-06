import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function listOutbox(params: any = {}) {
  const res = await api.get('/api/v1/notifications/outbox/' + qs(params));
  return res.data;
}
export async function getMessage(id: string) {
  const res = await api.get(`/api/v1/notifications/outbox/${id}/`);
  return res.data;
}
