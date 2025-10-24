export type UUID = string

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface BaseEntity {
  id: UUID
  created_at?: string
  updated_at?: string
}
