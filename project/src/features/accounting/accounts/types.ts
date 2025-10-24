import type { BaseEntity, Paginated } from '../../../types/common'
import type { AccountType } from '../../../types/enums'

export interface GLAccountDTO extends BaseEntity {
  code: string
  name: string
  type: AccountType
  is_contra: boolean
  parent_code?: string | null
}

export interface GLAccountCreate {
  code: string
  name: string
  type: AccountType
  is_contra?: boolean
  parent_code?: string | null
}
export type GLAccountUpdate = Partial<GLAccountCreate>
export type GLAccountPage = Paginated<GLAccountDTO>
