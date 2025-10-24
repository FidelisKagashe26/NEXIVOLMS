import { api } from '../../../lib/axios'
import type { JournalEntryDTO, JournalEntryCreate, JournalEntryPage } from './types'

const BASE = '/api/v1/journals/'

export async function listJournals(params: { page?: number; page_size?: number } = {}): Promise<JournalEntryPage> {
  const { data } = await api.get<JournalEntryPage>(BASE, { params })
  return data
}
export async function getJournal(id: string): Promise<JournalEntryDTO> {
  const { data } = await api.get<JournalEntryDTO>(\`\${BASE}\${id}/\`)
  return data
}
export async function createJournal(payload: JournalEntryCreate): Promise<JournalEntryDTO> {
  const { data } = await api.post<JournalEntryDTO>(BASE, payload)
  return data
}
