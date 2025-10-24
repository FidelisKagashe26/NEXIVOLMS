import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'

const Logout: React.FC = () => {
  const { logout } = useAuth()
  const nav = useNavigate()
  useEffect(() => {
    logout()
    nav('/login', { replace: true })
  }, [logout, nav])
  return null
}
export default Logout
