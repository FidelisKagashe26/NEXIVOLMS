import { useAuth } from './useAuth'
import type { Permission } from '../types/permissions'

export function usePermissions() {
  const { user, hasAll, hasAny } = useAuth()
  return {
    user,
    hasAll: (perms: Permission[]) => hasAll(perms),
    hasAny: (perms: Permission[]) => hasAny(perms),
  }
}
