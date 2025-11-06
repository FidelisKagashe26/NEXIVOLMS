import React from 'react';
import { useTenant } from '../../providers/TenantProvider';

export default function RequireTenant({ children }: { children: React.ReactNode }) {
  const { tenantId } = useTenant();
  if (!tenantId) return <div style={{ padding: 16 }}>Select tenant to continue.</div>;
  return <>{children}</>;
}
