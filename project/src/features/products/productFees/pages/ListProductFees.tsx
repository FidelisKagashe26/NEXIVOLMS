import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listProductFees, deleteProductFee } from '../api'
import type { ProductFeeDTO } from '../types'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import { HasPermission } from '../../../../components/guard/HasPermission'

const ListProductFees: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['productFees', productId], queryFn: ()=>listProductFees(productId!) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteProductFee(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['productFees', productId] }) }
  })
  const rows: ProductFeeDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Product Fees</h1>
        <HasPermission anyOf={['Products | product fee | Can add product fee']}>
          <Link to={`/products/loan-products/${productId}/fees/new`}><Button>New Fee</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<ProductFeeDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No fees" action={
            <HasPermission anyOf={['Products | product fee | Can add product fee']}>
              <Link to={`/products/loan-products/${productId}/fees/new`}><Button>Create fee</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'amount_type', header: 'Type' },
            { key: 'amount', header: 'Amount' },
            { key: 'timing', header: 'Timing' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Products | product fee | Can change product fee']}>
                    <Link to={`/products/loan-products/${productId}/fees/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Products | product fee | Can delete product fee']}>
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
export default ListProductFees
