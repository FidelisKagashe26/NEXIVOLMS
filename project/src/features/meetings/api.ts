// src/features/meetings/api.ts
import api from '../../lib/axios';
import type { MeetingDTO, MeetingCreate, MeetingUpdate, MeetingPage } from './types';

const BASE = '/api/v1/meetings/';

export type ListMeetingsParams = {
  page?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  /** Filter by Group UUID per OpenAPI (`group__id`) */
  group__id?: string;
};

export async function listMeetings(params: ListMeetingsParams = {}): Promise<MeetingPage> {
  const { data } = await api.get<MeetingPage>(BASE, { params });
  // In case a non-paginated array occasionally comes back (defensive)
  if (Array.isArray(data)) {
    const results = data as unknown as MeetingDTO[];
    return { count: results.length, next: null, previous: null, results };
  }
  return data;
}

export async function getMeeting(id: string): Promise<MeetingDTO> {
  const { data } = await api.get<MeetingDTO>(`${BASE}${id}/`);
  return data;
}

export async function createMeeting(payload: MeetingCreate): Promise<MeetingDTO> {
  const { data } = await api.post<MeetingDTO>(BASE, payload);
  return data;
}

/** Use PATCH to allow partial updates (OpenAPI supports PUT & PATCH) */
export async function updateMeeting(id: string, payload: MeetingUpdate): Promise<MeetingDTO> {
  const { data } = await api.patch<MeetingDTO>(`${BASE}${id}/`, payload);
  return data;
}

export async function deleteMeeting(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`);
}
