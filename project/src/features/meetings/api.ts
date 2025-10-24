import { api } from '../../lib/axios'
import type { MeetingDTO, MeetingCreate, MeetingUpdate, MeetingPage } from './types'

const BASE = '/api/v1/meetings/'

export async function listMeetings(params: { page?: number; page_size?: number; group?: string } = {}): Promise<MeetingPage> {
  const { data } = await api.get<MeetingPage>(BASE, { params })
  return data
}
export async function getMeeting(id: string): Promise<MeetingDTO> {
  const { data } = await api.get<MeetingDTO>(\`\${BASE}\${id}/\`)
  return data
}
export async function createMeeting(payload: MeetingCreate): Promise<MeetingDTO> {
  const { data } = await api.post<MeetingDTO>(BASE, payload)
  return data
}
export async function updateMeeting(id: string, payload: MeetingUpdate): Promise<MeetingDTO> {
  const { data } = await api.patch<MeetingDTO>(\`\${BASE}\${id}/\`, payload)
  return data
}
export async function deleteMeeting(id: string): Promise<void> {
  await api.delete(\`\${BASE}\${id}/\`)
}
