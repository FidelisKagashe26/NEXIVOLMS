import React from 'react'
/**
 * Thin wrapper kept for future expansion (feature flags, remote policies, etc.)
 * Currently just renders children.
 */
export const PermissionsProvider: React.FC<React.PropsWithChildren> = ({ children }) => <>{children}</>
