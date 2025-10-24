import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Loading } from '../ui/Loading'

const RequireAuth: React.FC = () => {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Loading/>
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />
  return <Outlet/>
}
export default RequireAuth
