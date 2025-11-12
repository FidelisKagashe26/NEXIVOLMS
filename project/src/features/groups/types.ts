import type { BaseEntity, UUID, Paginated } from '../../types/common';

export interface GroupDTO extends BaseEntity {
  code: string;
  name: string;
  tenant?: UUID | null;
}

export interface GroupCreate {
  code: string;
  name: string;
  tenant?: UUID | null;
}
export type GroupUpdate = Partial<GroupCreate>;
export type GroupPage = Paginated<GroupDTO>;
