import type { BaseEntity } from '../../../types/common'

export interface HolidayDTO extends BaseEntity {
  date: string   // 'YYYY-MM-DD'
  name: string
}

export interface HolidayCreate {
  date: string
  name: string
}

export type HolidayUpdate = Partial<HolidayCreate>
