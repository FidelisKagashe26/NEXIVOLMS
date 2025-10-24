import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTenant } from '../../hooks/useTenant'

export const Topbar: React.FC = () => {
  const { user } = useAuth()
  const { tenantId } = useTenant()
  return (
    <header className="h-14 bg-white border-b flex items-center justify-between px-4">
      <div className="font-semibold">Microfinance Admin</div>
      <div className="flex items-center gap-4 text-sm">
        {tenantId && <span className="text-gray-500">Tenant: <strong>{tenantId}</strong></span>}
        <Link to="/profile" className="text-gray-700 hover:underline">{user?.email}</Link>
        <Link to="/logout" className="text-red-600 hover:underline">Logout</Link>
      </div>
    </header>
  )
}
