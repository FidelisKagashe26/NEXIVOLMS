import React from 'react';
import { usePermissions } from '../../providers/PermissionsProvider';

export default function RequirePermissions({
  allow,
  children,
}: {
  allow: string[]; children: React.ReactNode;
}) {
  const { permissions } = usePermissions();
  const ok = allow.every(p => permissions.includes(p));
  if (!ok) return <div style={{ padding: 16, color: 'crimson' }}>Permission denied</div>;
  return <>{children}</>;
}
