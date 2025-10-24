import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listUsers, deleteUser } from '../api'
import type { UserDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListUsers: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['users', { page: 1 }], queryFn: () => listUsers({ page: 1 }) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['users'] }) }
  })

  const rows: UserDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users</h1>
        <HasPermission allOf={['Users | user | Can add user']}>
          <Link to="/users/new"><Button>New User</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<UserDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No users" action={
            <HasPermission allOf={['Users | user | Can add user']}>
              <Link to="/users/new"><Button>Create your first user</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'email', header: 'Email' },
            { key: 'first_name', header: 'First' },
            { key: 'last_name', header: 'Last' },
            { key: 'phone', header: 'Phone' },
            { key: 'is_active', header: 'Active', render: (r)=> r.is_active ? 'Yes' : 'No' },
            { key: 'role', header: 'Role', render: (r)=> r.role?.name ?? '-' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2">
                  <HasPermission allOf={['Users | user | Can view user']}>
                    <Link to={`/users/${r.id}`} className="underline text-sm">View</Link>
                  </HasPermission>
                  <HasPermission allOf={['Users | user | Can change user']}>
                    <Link to={`/users/${r.id}/edit`} className="underline text-sm">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Users user Can delete user','Users | user | Can delete user']}>
                    <button className="text-red-600 underline text-sm" onClick={()=>remove.mutate(r.id)}>Delete</button>
                  </HasPermission>
                </div>
              )
            }
          ]}
        />
      )}
    </div>
  )
}
export default ListUsers
