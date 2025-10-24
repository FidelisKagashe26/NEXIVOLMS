import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listTenants, deleteTenant } from '../api'
import type { TenantDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListTenants: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['tenants',{page:1}], queryFn: ()=>listTenants({page:1}) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteTenant(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['tenants'] }) }
  })
  const rows: TenantDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Tenants</h1>
        <HasPermission anyOf={['Tenants | tenant | Can add tenant']}>
          <Link to="/tenants/new"><Button>New Tenant</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<TenantDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No tenants" action={
            <HasPermission anyOf={['Tenants | tenant | Can add tenant']}>
              <Link to="/tenants/new"><Button>Create tenant</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            { key: 'sender_id', header: 'Sender ID' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <Link to={`/tenants/${r.id}`} className="underline">View</Link>
                  <HasPermission allOf={['Tenants | tenant | Can change tenant']}>
                    <Link to={`/tenants/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Tenants | tenant | Can delete tenant']}>
                    <button className="text-red-600 underline" onClick={()=>remove.mutate(r.id)}>Delete</button>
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
export default ListTenants
