import type { BaseEntity, UUID, Paginated } from '../../types/common';

export type GroupRole = 'member' | 'chair' | 'secretary' | 'treasurer';

export interface GroupMembershipDTO extends BaseEntity {
  role: GroupRole;
  group: UUID;
  client: UUID;
}

export interface GroupMembershipCreate {
  role: GroupRole;
  group: UUID;
  client: UUID;
}

export type GroupMembershipUpdate = Partial<GroupMembershipCreate>;
export type GroupMembershipPage = Paginated<GroupMembershipDTO>;
