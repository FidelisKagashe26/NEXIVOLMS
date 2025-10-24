import type { BaseEntity } from '../../types/common'

export interface BranchDTO extends BaseEntity {
  name: string
  code: string
  tenant?: string | null
}

export interface BranchCreate {
  name: string
  code: string
}

export type BranchUpdate = Partial<BranchCreate>
