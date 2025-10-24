import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listLoans, deleteLoan } from '../api'
import type { LoanDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'
import { fmt } from '../../../lib/format'

const ListLoans: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['loans',{page:1}], queryFn: ()=>listLoans({page:1}) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteLoan(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['loans'] }) }
  })

  const rows: LoanDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Loans</h1>
        <HasPermission anyOf={['Loans | loan | Can add loan']}>
          <Link to="/loans/new"><Button>New Loan</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<LoanDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No loans" action={
            <HasPermission anyOf={['Loans | loan | Can add loan']}>
              <Link to="/loans/new"><Button>Create loan</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'product', header: 'Product ID' },
            { key: 'client', header: 'Client ID' },
            { key: 'group', header: 'Group ID' },
            { key: 'principal', header: 'Principal', render: (r)=>fmt.money(r.principal) },
            { key: 'term', header: 'Term' },
            { key: 'start_date', header: 'Start' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2">
                  <HasPermission allOf={['Loans | loan | Can view loan']}>
                    <Link to={`/loans/${r.id}`} className="underline text-sm">View</Link>
                  </HasPermission>
                  <HasPermission allOf={['Loans | loan | Can change loan']}>
                    <Link to={`/loans/${r.id}/edit`} className="underline text-sm">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Loans | loan | Can delete loan']}>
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
export default ListLoans
