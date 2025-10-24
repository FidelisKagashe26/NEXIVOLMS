import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listBranches, deleteBranch } from '../api'
import type { BranchDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListBranches: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['branches',{page:1}], queryFn: ()=>listBranches({page:1}) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteBranch(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['branches'] }) }
  })
  const rows: BranchDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Branches</h1>
        <HasPermission anyOf={['Tenants | branch | Can add branch']}>
          <Link to="/branches/new"><Button>New Branch</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<BranchDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No branches" action={
            <HasPermission anyOf={['Tenants | branch | Can add branch']}>
              <Link to="/branches/new"><Button>Create branch</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Tenants | branch | Can change branch']}>
                    <Link to={`/branches/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Tenants | branch | Can delete branch']}>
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
export default ListBranches
