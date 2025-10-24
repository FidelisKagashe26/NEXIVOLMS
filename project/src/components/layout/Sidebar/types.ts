import type { Permission } from '../../../types/permissions'

export interface MenuItem {
  label: string
  path?: string
  children?: MenuItem[]
  required?: Permission[]  // RBAC
}
