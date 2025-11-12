// src/features/notifications/types.ts
import type { BaseEntity, Paginated, UUID } from '../../types/common';

/** Outbound message (email/SMS/push/etc.) */
export interface OutboundMessageDTO extends BaseEntity {
  to: string;
  channel: string;          // e.g. 'SMS' | 'EMAIL' | backend-defined
  subject?: string | null;
  body?: string | null;
  template?: UUID | null;   // if created from a template
  status: string;           // e.g. 'QUEUED' | 'SENT' | 'FAILED'
  error?: string | null;
  sent_at?: string | null;
}

export type OutboundMessagePage = Paginated<OutboundMessageDTO>;

/** Notification template */
export interface TemplateDTO extends BaseEntity {
  code: string;
  name: string;
  channel: string;          // e.g. 'SMS' | 'EMAIL'
  subject?: string | null;
  body: string;
  is_active: boolean;
}
export type TemplateCreate = Omit<TemplateDTO, keyof BaseEntity>;
export type TemplateUpdate = Partial<TemplateCreate>;
export type TemplatePage = Paginated<TemplateDTO>;

/** OTP */
export interface OTPRequestPayload {
  destination: string;      // phone/email
  channel: string;          // 'SMS' | 'EMAIL' | ...
  context?: string;         // optional tag (e.g., 'login')
}

export interface OTPVerifyPayload {
  token: string;
  destination?: string;     // sometimes required by backend
  context?: string;
}

/** Send ad-hoc notification */
export interface SendRequestPayload {
  to: string;
  channel: string;
  // Either use a template...
  template_code?: string;
  template_id?: UUID;
  params?: Record<string, unknown>;
  // ...or supply content directly:
  subject?: string;
  body?: string;
}
