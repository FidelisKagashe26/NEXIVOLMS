import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listLoanProducts, deleteLoanProduct } from '../api'
import type { LoanProductDTO } from '../types'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import { HasPermission } from '../../../../components/guard/HasPermission'

const ListLoanProducts: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['loanProducts',{page:1}], queryFn: ()=>listLoanProducts({page:1}) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteLoanProduct(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['loanProducts'] }) }
  })
  const rows: LoanProductDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Loan Products</h1>
        <HasPermission anyOf={['Products | loan product | Can add loan product']}>
          <Link to="/products/loan-products/new"><Button>New Product</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<LoanProductDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No products" action={
            <HasPermission anyOf={['Products | loan product | Can add loan product']}>
              <Link to="/products/loan-products/new"><Button>Create product</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            { key: 'interest_method', header: 'Method' },
            { key: 'interest_rate_apy', header: 'APY' },
            { key: 'period_unit', header: 'Period' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <Link to={`/products/loan-products/${r.id}`} className="underline">View</Link>
                  <HasPermission allOf={['Products | loan product | Can change loan product']}>
                    <Link to={`/products/loan-products/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Products | loan product | Can delete loan product']}>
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
export default ListLoanProducts
