import { qs } from '../../../api/http';
import api from '../../../lib/axios';

export async function getCollectionsReport(params: { start?: string; end?: string; group?: string }) {
  const res = await api.get('/api/v1/reports/collections' + qs(params));
  return res.data;
}
