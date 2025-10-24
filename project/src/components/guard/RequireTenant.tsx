import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useTenant } from '../../hooks/useTenant'

const RequireTenant: React.FC = () => {
  const { tenantId } = useTenant()
  if (!tenantId) return <Navigate to="/profile" replace />
  return <Outlet/>
}
export default RequireTenant
