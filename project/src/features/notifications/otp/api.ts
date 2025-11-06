import api from '../../../lib/axios';

export type Channel = 'SMS' | 'EMAIL';
export type OTPRequestPayload = { target: string; channel: Channel; purpose?: string; ttl_minutes?: number };
export type OTPVerifyPayload = { target: string; channel: Channel; code: string; purpose?: string; user_id?: string };

export async function requestOTP(payload: OTPRequestPayload) {
  const res = await api.post('/api/v1/notifications/otp/request', payload);
  return res.data;
}

export async function verifyOTP(payload: OTPVerifyPayload) {
  const res = await api.post('/api/v1/notifications/otp/verify', payload);
  return res.data;
}
