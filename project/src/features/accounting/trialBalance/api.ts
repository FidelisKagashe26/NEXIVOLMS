import { api } from '../../../lib/axios'
import type { GLAccountDTO } from '../accounts/types'

export interface TrialRow {
  account: GLAccountDTO
  debit: string
  credit: string
  balance: string
}
export interface TrialBalanceDTO {
  as_of: string
  rows: TrialRow[]
  totals: { debit: string; credit: string; balance: string }
}

const BASE = '/api/v1/trial-balance/'

export async function fetchTrialBalance(params: { as_of?: string } = {}): Promise<TrialBalanceDTO> {
  const { data } = await api.get<TrialBalanceDTO>(BASE, { params })
  return data
}
