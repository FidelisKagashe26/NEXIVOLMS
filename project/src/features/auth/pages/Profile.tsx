import React from 'react'
import { useAuth } from '../../../hooks/useAuth'

const Profile: React.FC = () => {
  const { user } = useAuth()
  if (!user) return null
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">My Profile</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><div className="text-gray-500 text-sm">Email</div><div>{user.email}</div></div>
        <div><div className="text-gray-500 text-sm">Name</div><div>{user.first_name ?? ''} {user.last_name ?? ''}</div></div>
        <div><div className="text-gray-500 text-sm">Phone</div><div>{user.phone ?? '-'}</div></div>
        <div><div className="text-gray-500 text-sm">Role</div><div>{user.role?.name ?? '-'}</div></div>
      </div>
    </div>
  )
}
export default Profile
