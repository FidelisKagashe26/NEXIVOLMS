import type { BaseEntity, UUID, Paginated } from '../../types/common';

// Match OpenAPI (lowercase values)
export type AttendanceStatus = 'present' | 'absent' | 'excused' | 'late';

export interface AttendanceDTO extends BaseEntity {
  status: AttendanceStatus;
  remark?: string;
  meeting: UUID;
  client: UUID;
}

export interface AttendanceCreate {
  status: AttendanceStatus;
  remark?: string;
  meeting: UUID;
  client: UUID;
}

export type AttendanceUpdate = Partial<AttendanceCreate>;
export type AttendancePage = Paginated<AttendanceDTO>;
