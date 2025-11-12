// src/features/notifications/api.ts
import api from '../../lib/axios';
import type {
  OutboundMessageDTO,
  OutboundMessagePage,
  OTPRequestPayload,
  OTPVerifyPayload,
  SendRequestPayload,
  TemplateDTO,
  TemplateCreate,
  TemplatePage,
  TemplateUpdate,
} from './types';

const BASE = '/api/v1/notifications';

export type ListParams = {
  page?: number;
  limit?: number;
  search?: string;
  ordering?: string;
};

/** OTP */
export async function requestOTP(payload: OTPRequestPayload): Promise<Record<string, unknown>> {
  const { data } = await api.post(`${BASE}/otp/request`, payload);
  return data;
}
export async function verifyOTP(payload: OTPVerifyPayload): Promise<Record<string, unknown>> {
  const { data } = await api.post(`${BASE}/otp/verify`, payload);
  return data;
}

/** Outbox */
export async function listOutbox(params: ListParams = {}): Promise<OutboundMessagePage> {
  const { data } = await api.get<OutboundMessagePage>(`${BASE}/outbox/`, { params });
  if (Array.isArray(data)) {
    const results = data as unknown as OutboundMessageDTO[];
    return { count: results.length, next: null, previous: null, results };
  }
  return data;
}
export async function getOutboxMessage(id: string): Promise<OutboundMessageDTO> {
  const { data } = await api.get<OutboundMessageDTO>(`${BASE}/outbox/${id}/`);
  return data;
}

/** Send notification */
export async function sendNotification(payload: SendRequestPayload): Promise<OutboundMessageDTO> {
  const { data } = await api.post<OutboundMessageDTO>(`${BASE}/send`, payload);
  return data;
}

/** Templates */
export async function listTemplates(params: ListParams = {}): Promise<TemplatePage> {
  const { data } = await api.get<TemplatePage>(`${BASE}/templates/`, { params });
  if (Array.isArray(data)) {
    const results = data as unknown as TemplateDTO[];
    return { count: results.length, next: null, previous: null, results };
  }
  return data;
}
export async function getTemplate(id: string): Promise<TemplateDTO> {
  const { data } = await api.get<TemplateDTO>(`${BASE}/templates/${id}/`);
  return data;
}
export async function createTemplate(payload: TemplateCreate): Promise<TemplateDTO> {
  const { data } = await api.post<TemplateDTO>(`${BASE}/templates/`, payload);
  return data;
}
export async function updateTemplate(id: string, payload: TemplateUpdate): Promise<TemplateDTO> {
  const { data } = await api.patch<TemplateDTO>(`${BASE}/templates/${id}/`, payload);
  return data;
}
export async function deleteTemplate(id: string): Promise<void> {
  await api.delete(`${BASE}/templates/${id}/`);
}
