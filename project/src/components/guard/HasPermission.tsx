import React from 'react'
import type { Permission } from '../../types/permissions'
import { usePermissions } from '../../hooks/usePermissions'

interface Props {
  allOf?: Permission[]
  anyOf?: Permission[]
  children: React.ReactNode
}
export const HasPermission: React.FC<Props> = ({ allOf, anyOf, children }) => {
  const { hasAll, hasAny } = usePermissions()
  const okAll = allOf ? hasAll(allOf) : true
  const okAny = anyOf ? hasAny(anyOf) : true
  return (okAll && okAny) ? <>{children}</> : null
}
