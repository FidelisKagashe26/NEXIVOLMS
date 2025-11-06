import api from '../../../lib/axios';

export async function sendMessage(body: {
  to: string;
  channel: 'SMS' | 'EMAIL';
  template_code?: string;
  subject?: string;
  content?: string;
  variables?: Record<string, string>;
}) {
  const res = await api.post('/api/v1/notifications/send', body);
  return res.data;
}
