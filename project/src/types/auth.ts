import type { BaseEntity, UUID } from './common'

export interface Role extends BaseEntity {
  name: string
  permissions: string[]
}

export interface User extends BaseEntity {
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  is_active: boolean
  is_staff: boolean
  role: Role | null
  tenant: UUID | null
}

export interface TokenPair {
  access: string
  refresh: string
}
