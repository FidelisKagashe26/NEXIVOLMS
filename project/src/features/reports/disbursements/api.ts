import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function getDisbursementsReport(params: { start?: string; end?: string; group?: string }) {
  const res = await api.get('/api/v1/reports/disbursements' + qs(params));
  return res.data;
}
