import React from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { listProductFees, deleteProductFee, type PaginatedFeeList } from '../api'
import type { ProductFeeDTO, FeeTiming } from '../types'
import type { AmountType } from '../../../../types/enums'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import HasPermission from '../../../../components/guard/HasPermission'

// Type guards to avoid `any`
const isAmountType = (x: string): x is AmountType => x === 'FIXED' || x === 'PCT_PRINCIPAL'
const isFeeTiming  = (x: string): x is FeeTiming  => x === 'UPFRONT' || x === 'EACH_INSTALLMENT'

const ListProductFees: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const [params, setParams] = useSearchParams()
  const qc = useQueryClient()

  const page = Number(params.get('page') || 1)
  const search = params.get('search') || ''

  const amountTypeRaw = params.get('amount_type') || ''
  const timingRaw = params.get('timing') || ''

  const amount_type: AmountType | undefined = isAmountType(amountTypeRaw) ? amountTypeRaw : undefined
  const timing: FeeTiming | undefined = isFeeTiming(timingRaw) ? timingRaw : undefined

  const feesQ = useQuery<PaginatedFeeList, Error, PaginatedFeeList>({
    queryKey: ['productFees', { productId, page, search, amount_type, timing }],
    queryFn: () => listProductFees(productId!, { page, search, amount_type, timing }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteProductFee(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['productFees'] })
      const current = qc.getQueryData<PaginatedFeeList>(['productFees', { productId, page, search, amount_type, timing }])
      const len = current?.results?.length ?? 0
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params); next.set('page', String(page - 1)); setParams(next, { replace: true })
      }
    },
  })

  const rows: ProductFeeDTO[] = feesQ.data?.results ?? []

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const term = String(fd.get('q') || '')
    const next = new URLSearchParams(params)
    if (term) next.set('search', term); else next.delete('search')
    next.set('page', '1')
    setParams(next, { replace: true })
  }

  const setFilter = (key: 'amount_type' | 'timing', val: string) => {
    const next = new URLSearchParams(params)
    if (val) next.set(key, val); else next.delete(key)
    next.set('page', '1')
    setParams(next, { replace: true })
  }

  const go = (p: number) => {
    const next = new URLSearchParams(params); next.set('page', String(p)); setParams(next, { replace: true })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Product Fees</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="Products | product fee | Can add product fee">
            <Link to={`/products/loan-products/${productId}/fees/new`}><Button>New Fee</Button></Link>
          </HasPermission>
        </div>
      </div>

      <div className="flex gap-2">
        <select
          className="border rounded px-2 py-1 text-sm"
          value={amountTypeRaw}
          onChange={(e)=>setFilter('amount_type', e.target.value)}
        >
          <option value="">Amount Type: All</option>
          <option value="FIXED">Fixed</option>
          <option value="PCT_PRINCIPAL">% of principal</option>
        </select>
        <select
          className="border rounded px-2 py-1 text-sm"
          value={timingRaw}
          onChange={(e)=>setFilter('timing', e.target.value)}
        >
          <option value="">Timing: All</option>
          <option value="UPFRONT">Upfront</option>
          <option value="EACH_INSTALLMENT">Each installment</option>
        </select>
      </div>

      {feesQ.isLoading ? <div>Loading…</div> : (
        <Table<ProductFeeDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title={search ? 'No fees match your search' : 'No fees'} action={
            <HasPermission perm="Products | product fee | Can add product fee">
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
                  <HasPermission perm="Products | product fee | Can change product fee">
                    <Link to={`/products/loan-products/${productId}/fees/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="Products | product fee | Can delete product fee">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={()=>{ if (confirm('Delete fee?')) remove.mutate(r.id) }}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                  </HasPermission>
                </div>
              )
            }
          ]}
        />
      )}

      {!!feesQ.data && (feesQ.data.next || feesQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" disabled={!feesQ.data.previous || page <= 1} onClick={()=>go(page-1)}>Prev</Button>
          <span className="text-sm">Page {page}</span>
          <Button variant="secondary" disabled={!feesQ.data.next} onClick={()=>go(page+1)}>Next</Button>
        </div>
      )}
    </div>
  )
}
export default ListProductFees
