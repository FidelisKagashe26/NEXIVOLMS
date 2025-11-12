import api from '../../lib/axios';
import type { GroupDTO, GroupCreate, GroupPage } from './types';

const BASE = '/api/v1/groups/';

type ListParams = {
  page?: number;
  limit?: number;
  search?: string;
  code?: string;
  tenant__id?: string; // UUID
  ordering?: string;
};

export async function listGroups(params: ListParams = {}): Promise<GroupPage> {
  const { data } = await api.get<GroupPage>(BASE, { params });
  return data;
}

export async function getGroup(id: string): Promise<GroupDTO> {
  const { data } = await api.get<GroupDTO>(`${BASE}${id}/`);
  return data;
}

export async function createGroup(body: GroupCreate): Promise<GroupDTO> {
  const { data } = await api.post<GroupDTO>(BASE, body);
  return data;
}

export async function updateGroup(id: string, body: GroupCreate): Promise<GroupDTO> {
  const { data } = await api.put<GroupDTO>(`${BASE}${id}/`, body);
  return data;
}

export async function deleteGroup(id: string): Promise<void> {
  await api.delete(`${BASE}${id}/`);
}
