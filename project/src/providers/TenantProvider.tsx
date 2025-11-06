import React, { createContext, useContext, useMemo, useState } from 'react';

type Tenant = { id: string; name?: string } | null;
type Ctx = { tenant: Tenant; setTenant: (t: Tenant) => void };

const TenantContext = createContext<Ctx | null>(null);

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('TenantContext missing');
  return ctx;
}

export default function TenantProvider({ children }: { children: React.ReactNode }) {
  const [tenant, setTenant] = useState<Tenant>(null);
  const value = useMemo(() => ({ tenant, setTenant }), [tenant]);
  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}
