import type { BaseEntity } from '../../types/common'

export interface UserDTO extends BaseEntity {
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  is_active: boolean
  is_staff: boolean
  role: { id: string; name: string; permissions: string[] } | null
  tenant: string | null
}

export interface UserCreate {
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  is_active?: boolean
}

export interface UserUpdate {
  email?: string
  first_name?: string
  last_name?: string
  phone?: string
  is_active?: boolean
}
