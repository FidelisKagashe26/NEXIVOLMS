import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getUser } from '../api'
import { HasPermission } from '../../../components/guard/HasPermission'

const ViewUser: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useQuery({ queryKey: ['user', id], queryFn: ()=> getUser(id!) })
  if (isLoading || !data) return <div>Loading…</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">User</h1>
        <HasPermission allOf={['Users | user | Can change user']}>
          <Link to={`/users/${data.id}/edit`} className="underline">Edit</Link>
        </HasPermission>
      </div>
      <div className="card card-p grid sm:grid-cols-2 gap-4">
        <div><div className="text-sm text-gray-500">Email</div><div>{data.email}</div></div>
        <div><div className="text-sm text-gray-500">Name</div><div>{data.first_name ?? ''} {data.last_name ?? ''}</div></div>
        <div><div className="text-sm text-gray-500">Phone</div><div>{data.phone ?? '-'}</div></div>
        <div><div className="text-sm text-gray-500">Active</div><div>{data.is_active ? 'Yes' : 'No'}</div></div>
        <div><div className="text-sm text-gray-500">Role</div><div>{data.role?.name ?? '-'}</div></div>
        <div><div className="text-sm text-gray-500">Tenant</div><div>{data.tenant ?? '-'}</div></div>
      </div>
    </div>
  )
}
export default ViewUser
