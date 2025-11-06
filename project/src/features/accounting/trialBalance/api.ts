import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function getTrialBalance(params: { as_of?: string } = {}) {
  const res = await api.get('/api/v1/accounting/trial-balance' + qs(params));
  return res.data;
}
