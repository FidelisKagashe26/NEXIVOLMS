import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function getVintage(params: { as_of?: string; from?: string; to?: string }) {
  const res = await api.get('/api/v1/reports/vintage' + qs(params));
  return res.data;
}
