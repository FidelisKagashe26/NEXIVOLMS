import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function listCRBBatches(params: any = {}) {
  const res = await api.get('/api/v1/compliance/crb/batches/' + qs(params));
  return res.data;
}
export async function getCRBBatch(id: string) {
  const res = await api.get(`/api/v1/compliance/crb/batches/${id}/`);
  return res.data;
}
export async function createCRBBatch(body: any) {
  const res = await api.post(`/api/v1/compliance/crb/batches/`, body);
  return res.data;
}
