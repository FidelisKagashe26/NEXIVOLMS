import { api } from '../../../lib/axios'
import type { Paginated } from '../../../types/common'
import type { HolidayDTO, HolidayCreate, HolidayUpdate } from './types'

const BASE = '/api/v1/holidays/'

export async function listHolidays(params: { page?: number; page_size?: number } = {}): Promise<Paginated<HolidayDTO>> {
  const { data } = await api.get<Paginated<HolidayDTO>>(BASE, { params })
  return data
}
export async function getHoliday(id: string): Promise<HolidayDTO> {
  const { data } = await api.get<HolidayDTO>(`${BASE}${id}/`)
  return data
}
export async function createHoliday(payload: HolidayCreate): Promise<HolidayDTO> {
  const { data } = await api.post<HolidayDTO>(BASE, payload)
  return data
}
export async function updateHoliday(id: string, payload: HolidayUpdate): Promise<HolidayDTO> {
  const { data } = await api.patch<HolidayDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteHoliday(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}
