import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listRoles, deleteRole } from '../api'
import type { RoleDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListRoles: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['roles', { page: 1 }], queryFn: () => listRoles({ page: 1 }) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['roles'] }) }
  })

  const rows: RoleDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Roles</h1>
        <HasPermission allOf={['Users | role | Can add role']}>
          <Link to="/roles/new"><Button>New Role</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<RoleDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No roles" action={
            <HasPermission allOf={['Users | role | Can add role']}>
              <Link to="/roles/new"><Button>Create your first role</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'permissions', header: 'Permissions', className:'max-w-xl', render: (r)=> <span className="text-xs text-gray-600">{r.permissions.join(', ')}</span> },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2">
                  <HasPermission allOf={['Users | role | Can change role']}>
                    <Link to={`/roles/${r.id}/edit`} className="underline text-sm">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Users role | Can delete role','Users | role | Can delete role']}>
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
export default ListRoles
