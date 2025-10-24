import type { BaseEntity, UUID, Paginated } from '../../../types/common'

export interface JournalLineDTO extends BaseEntity {
  account: UUID
  debit: string
  credit: string
  memo?: string
}

export interface JournalEntryDTO extends BaseEntity {
  happened_on: string
  reference?: string
  memo?: string
  lines: JournalLineDTO[]
}

export interface JournalLineCreate {
  account: UUID
  debit?: string
  credit?: string
  memo?: string
}

export interface JournalEntryCreate {
  happened_on: string
  reference?: string
  memo?: string
  lines: JournalLineCreate[]
}

export type JournalEntryPage = Paginated<JournalEntryDTO>
