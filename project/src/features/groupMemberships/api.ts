import api from '../../lib/axios';
import type {
  GroupMembershipDTO,
  GroupMembershipCreate,
  GroupMembershipUpdate,
  GroupMembershipPage,
} from './types';

const BASE = '/api/v1/group-memberships/';

type ListParams = {
  page?: number;
  limit?: number;            // OpenAPI uses "limit"
  search?: string;
  role?: 'member' | 'chair' | 'secretary' | 'treasurer';
  group__id?: string;        // UUID
  client__id?: string;       // UUID
};

export async function listGroupMemberships(params: ListParams = {}): Promise<GroupMembershipPage> {
  const { data } = await api.get<GroupMembershipPage>(BASE, { params });
  return data;
}

export async function getGroupMembership(id: string): Promise<GroupMembershipDTO> {
  const { data } = await api.get<GroupMembershipDTO>(`${BASE}${id}/`);
  return data;
}

export async function createGroupMembership(
  payload: GroupMembershipCreate
): Promise<GroupMembershipDTO> {
  const { data } = await api.post<GroupMembershipDTO>(BASE, payload);
  return data;
}

export async function updateGroupMembership(
  id: string,
  payload: GroupMembershipUpdate
): Promise<GroupMembershipDTO> {
  const { data } = await api.patch<GroupMembershipDTO>(`${BASE}${id}/`, payload);
  return data;
}

export async function deleteGroupMembership(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`);
}
