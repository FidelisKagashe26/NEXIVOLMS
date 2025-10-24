import type { BaseEntity } from '../../types/common'

export interface TenantDTO extends BaseEntity {
  name: string
  code: string
  primary_color?: string
  secondary_color?: string
  sender_id?: string
}

export interface TenantCreate {
  name: string
  code: string
  primary_color?: string
  secondary_color?: string
  sender_id?: string
}

export type TenantUpdate = Partial<TenantCreate>
