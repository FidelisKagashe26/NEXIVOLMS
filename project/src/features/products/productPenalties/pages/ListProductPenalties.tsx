import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listProductPenalties, deleteProductPenalty } from '../api'
import type { ProductPenaltyDTO } from '../types'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import { HasPermission } from '../../../../components/guard/HasPermission'

const ListProductPenalties: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['productPenalties', productId], queryFn: ()=>listProductPenalties(productId!) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteProductPenalty(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['productPenalties', productId] }) }
  })
  const rows: ProductPenaltyDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Product Penalties</h1>
        <HasPermission anyOf={['Products | product penalty | Can add product penalty']}>
          <Link to={`/products/loan-products/${productId}/penalties/new`}><Button>New Penalty</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<ProductPenaltyDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No penalties" action={
            <HasPermission anyOf={['Products | product penalty | Can add product penalty']}>
              <Link to={`/products/loan-products/${productId}/penalties/new`}><Button>Create penalty</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'per_diem_pct', header: 'Per diem %' },
            { key: 'cap_pct_of_outstanding', header: 'Cap % of outst.' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Products | product penalty | Can change product penalty']}>
                    <Link to={`/products/loan-products/${productId}/penalties/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Products | product penalty | Can delete product penalty']}>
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
export default ListProductPenalties
