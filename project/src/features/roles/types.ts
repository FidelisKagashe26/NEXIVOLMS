import type { BaseEntity } from '../../types/common'

export interface RoleDTO extends BaseEntity {
  name: string
  permissions: string[]
}

export interface RoleCreate {
  name: string
  permissions: string[]
}

export type RoleUpdate = Partial<RoleCreate>
