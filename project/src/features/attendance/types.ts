import type { BaseEntity, UUID, Paginated } from '../../types/common'

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'EXCUSED' | 'LATE'

export interface AttendanceDTO extends BaseEntity {
  status: AttendanceStatus
  remark?: string
  meeting: UUID
  client: UUID
}

export interface AttendanceCreate {
  status: AttendanceStatus
  remark?: string
  meeting: UUID
  client: UUID
}

export type AttendanceUpdate = Partial<AttendanceCreate>
export type AttendancePage = Paginated<AttendanceDTO>
