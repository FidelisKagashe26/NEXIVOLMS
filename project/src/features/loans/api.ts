import { api } from '../../lib/axios'
import type { Paginated } from '../../types/common'
import type { LoanDTO, LoanCreate, LoanUpdate, ScheduleItemDTO, ApprovePayload, DisbursePayload, RepayPayload } from './types'

const BASE = '/api/v1/loans/'

export async function listLoans(params: { page?: number; page_size?: number; search?: string } = {}): Promise<Paginated<LoanDTO>> {
  const { data } = await api.get<Paginated<LoanDTO>>(BASE, { params })
  return data
}
export async function getLoan(id: string): Promise<LoanDTO> {
  const { data } = await api.get<LoanDTO>(`${BASE}${id}/`)
  return data
}
export async function createLoan(payload: LoanCreate): Promise<LoanDTO> {
  const { data } = await api.post<LoanDTO>(BASE, payload)
  return data
}
export async function updateLoan(id: string, payload: LoanUpdate): Promise<LoanDTO> {
  const { data } = await api.patch<LoanDTO>(`${BASE}${id}/`, payload)
  return data
}
export async function deleteLoan(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`)
}

export async function getSchedule(loanId: string): Promise<ScheduleItemDTO[]> {
  const { data } = await api.get<ScheduleItemDTO[]>(`${BASE}${loanId}/schedule/`)
  return data
}

// Actions (adjust these if your backend uses different paths)
export async function approveLoan(id: string, payload: ApprovePayload = {}): Promise<LoanDTO> {
  const { data } = await api.post<LoanDTO>(`${BASE}${id}/approve/`, payload)
  return data
}
export async function disburseLoan(id: string, payload: DisbursePayload): Promise<LoanDTO> {
  const { data } = await api.post<LoanDTO>(`${BASE}${id}/disburse/`, payload)
  return data
}
export async function repayLoan(id: string, payload: RepayPayload): Promise<void> {
  await api.post(`${BASE}${id}/repay/`, payload)
}

export async function listArrears(params: { page?: number; page_size?: number } = {}): Promise<Paginated<LoanDTO>> {
  const { data } = await api.get<Paginated<LoanDTO>>(`${BASE}arrears/`, { params })
  return data
}
