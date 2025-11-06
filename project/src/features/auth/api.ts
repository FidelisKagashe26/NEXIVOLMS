import api from '../../lib/axios';

export type EmailTokenObtainPair = { email: string; password: string };
export type TokenPair = { access: string; refresh?: string | null };

export async function login(payload: EmailTokenObtainPair): Promise<TokenPair> {
  const res = await api.post('/api/v1/auth/token', payload);
  return res.data;
}

export async function me() {
  const res = await api.get('/api/v1/auth/me');
  return res.data;
}
