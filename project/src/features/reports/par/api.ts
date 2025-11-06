import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function getPAR(params: { as_of?: string } = {}) {
  const res = await api.get('/api/v1/reports/portfolio/par' + qs(params));
  return res.data;
}
