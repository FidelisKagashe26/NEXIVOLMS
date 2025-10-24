import React, { createContext, useCallback, useMemo, useState } from 'react'
import { LS_TENANT } from '../lib/constants'
import type { UUID } from '../types/common'

interface TenantContextValue {
  tenantId: UUID | null
  setTenant(id: UUID | null): void
}

export const TenantContext = createContext<TenantContextValue>({
  tenantId: null,
  setTenant() { /* noop */ },
})

export const TenantProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [tenantId, setTenantId] = useState<UUID | null>(localStorage.getItem(LS_TENANT) as UUID | null)

  const setTenant = useCallback((id: UUID | null) => {
    setTenantId(id)
    if (id) localStorage.setItem(LS_TENANT, id)
    else localStorage.removeItem(LS_TENANT)
  }, [])

  const value = useMemo(() => ({ tenantId, setTenant }), [tenantId, setTenant])

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}
