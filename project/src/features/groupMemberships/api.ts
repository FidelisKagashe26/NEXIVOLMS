import { api } from '../../lib/axios'
import type { GroupMembershipDTO, GroupMembershipCreate, GroupMembershipUpdate, GroupMembershipPage } from './types'

const BASE = '/api/v1/group-memberships/'

export async function listGroupMemberships(params: { page?: number; page_size?: number; group?: string; client?: string } = {}): Promise<GroupMembershipPage> {
  const { data } = await api.get<GroupMembershipPage>(BASE, { params })
  return data
}
export async function getGroupMembership(id: string): Promise<GroupMembershipDTO> {
  const { data } = await api.get<GroupMembershipDTO>(\`\${BASE}\${id}/\`)
  return data
}
export async function createGroupMembership(payload: GroupMembershipCreate): Promise<GroupMembershipDTO> {
  const { data } = await api.post<GroupMembershipDTO>(BASE, payload)
  return data
}
export async function updateGroupMembership(id: string, payload: GroupMembershipUpdate): Promise<GroupMembershipDTO> {
  const { data } = await api.patch<GroupMembershipDTO>(\`\${BASE}\${id}/\`, payload)
  return data
}
export async function deleteGroupMembership(id: string): Promise<void> {
  await api.delete(\`\${BASE}\${id}/\`)
}
