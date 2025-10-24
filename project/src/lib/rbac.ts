import type { Permission } from '../types/permissions'
import type { User } from '../types/auth'

export function hasAll(user: User | null, required: Permission[] = []): boolean {
  const perms = user?.role?.permissions ?? []
  return required.every((p) => perms.includes(p))
}

export function hasAny(user: User | null, required: Permission[] = []): boolean {
  const perms = user?.role?.permissions ?? []
  return required.some((p) => perms.includes(p))
}
