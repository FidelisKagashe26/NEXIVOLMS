// src/features/meetings/types.ts
import type { BaseEntity, UUID, Paginated } from '../../types/common';

export interface MeetingDTO extends BaseEntity {
  scheduled_at: string;   // ISO datetime string
  location?: string;
  notes?: string;
  group: UUID;
}

export interface MeetingCreate {
  scheduled_at: string;
  location?: string;
  notes?: string;
  group: UUID;
}

export type MeetingUpdate = Partial<MeetingCreate>;
export type MeetingPage = Paginated<MeetingDTO>;
