import { api } from '../../lib/axios'
import type { AttendanceDTO, AttendanceCreate, AttendanceUpdate, AttendancePage } from './types'

const BASE = '/api/v1/attendance/'

export async function listAttendance(params: { page?: number; page_size?: number; meeting?: string; client?: string } = {}): Promise<AttendancePage> {
  const { data } = await api.get<AttendancePage>(BASE, { params })
  return data
}
export async function getAttendance(id: string): Promise<AttendanceDTO> {
  const { data } = await api.get<AttendanceDTO>(\`\${BASE}\${id}/\`)
  return data
}
export async function createAttendance(payload: AttendanceCreate): Promise<AttendanceDTO> {
  const { data } = await api.post<AttendanceDTO>(BASE, payload)
  return data
}
export async function updateAttendance(id: string, payload: AttendanceUpdate): Promise<AttendanceDTO> {
  const { data } = await api.patch<AttendanceDTO>(\`\${BASE}\${id}/\`, payload)
  return data
}
export async function deleteAttendance(id: string): Promise<void> {
  await api.delete(\`\${BASE}\${id}/\`)
}
