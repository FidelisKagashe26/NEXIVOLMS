import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listGLAccounts, deleteGLAccount } from '../../accounts/api'
import type { GLAccountDTO } from '../types'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import { HasPermission } from '../../../../components/guard/HasPermission'

const ListGLAccounts: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['glAccounts',{page:1}], queryFn: ()=>listGLAccounts({page:1}) })
  const rows: GLAccountDTO[] = data?.results ?? []

  const remove = useMutation({
    mutationFn: (id: string) => deleteGLAccount(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['glAccounts'] }) }
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">GL Accounts</h1>
        <HasPermission anyOf={['Accounting | gl account | Can add gl account']}>
          <Link to="/accounting/gl-accounts/new"><Button>New GL Account</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<GLAccountDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No GL Accounts" action={
            <HasPermission anyOf={['Accounting | gl account | Can add gl account']}>
              <Link to="/accounting/gl-accounts/new"><Button>Create GL Account</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            { key: 'type', header: 'Type' },
            { key: 'is_contra', header: 'Contra', render: (r)=> (r.is_contra ? 'Yes' : 'No') },
            { key: 'parent_code', header: 'Parent' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Accounting | gl account | Can change gl account']}>
                    <Link to={`/accounting/gl-accounts/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Accounting | gl account | Can delete gl account']}>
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
export default ListGLAccounts
