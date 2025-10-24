import { api } from '../../lib/axios'
import type { GroupDTO, GroupCreate, GroupUpdate, GroupPage } from './types'

const BASE = '/api/v1/groups/'

export async function listGroups(params: { page?: number; page_size?: number; search?: string } = {}): Promise<GroupPage> {
  const { data } = await api.get<GroupPage>(BASE, { params })
  return data
}
export async function getGroup(id: string): Promise<GroupDTO> {
  const { data } = await api.get<GroupDTO>(\`\${BASE}\${id}/\`)
  return data
}
export async function createGroup(payload: GroupCreate): Promise<GroupDTO> {
  const { data } = await api.post<GroupDTO>(BASE, payload)
  return data
}
export async function updateGroup(id: string, payload: GroupUpdate): Promise<GroupDTO> {
  const { data } = await api.patch<GroupDTO>(\`\${BASE}\${id}/\`, payload)
  return data
}
export async function deleteGroup(id: string): Promise<void> {
  await api.delete(\`\${BASE}\${id}/\`)
}
