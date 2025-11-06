import React from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { listProductPenalties, deleteProductPenalty, type PaginatedPenaltyList } from '../api'
import type { ProductPenaltyDTO } from '../types'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import HasPermission from '../../../../components/guard/HasPermission'

const ListProductPenalties: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const [params, setParams] = useSearchParams()
  const qc = useQueryClient()

  const page = Number(params.get('page') || 1)
  const search = params.get('search') || ''

  const penaltiesQ = useQuery<PaginatedPenaltyList, Error, PaginatedPenaltyList>({
    queryKey: ['productPenalties', { productId, page, search }],
    queryFn: () => listProductPenalties(productId!, { page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteProductPenalty(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['productPenalties'] })
      const current = qc.getQueryData<PaginatedPenaltyList>(['productPenalties', { productId, page, search }])
      const len = current?.results?.length ?? 0
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params); next.set('page', String(page - 1)); setParams(next, { replace: true })
      }
    },
  })

  const rows: ProductPenaltyDTO[] = penaltiesQ.data?.results ?? []

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const term = String(fd.get('q') || '')
    const next = new URLSearchParams(params)
    if (term) next.set('search', term); else next.delete('search')
    next.set('page', '1')
    setParams(next, { replace: true })
  }

  const go = (p: number) => {
    const next = new URLSearchParams(params); next.set('page', String(p)); setParams(next, { replace: true })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Product Penalties</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="Products | product penalty | Can add product penalty">
            <Link to={`/products/loan-products/${productId}/penalties/new`}><Button>New Penalty</Button></Link>
          </HasPermission>
        </div>
      </div>

      {penaltiesQ.isLoading ? <div>Loading…</div> : (
        <Table<ProductPenaltyDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title={search ? 'No penalties match your search' : 'No penalties'} action={
            <HasPermission perm="Products | product penalty | Can add product penalty">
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
                  <HasPermission perm="Products | product penalty | Can change product penalty">
                    <Link to={`/products/loan-products/${productId}/penalties/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="Products | product penalty | Can delete product penalty">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={()=>{ if (confirm('Delete penalty?')) remove.mutate(r.id) }}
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

      {!!penaltiesQ.data && (penaltiesQ.data.next || penaltiesQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" disabled={!penaltiesQ.data.previous || page <= 1} onClick={()=>go(page-1)}>Prev</Button>
          <span className="text-sm">Page {page}</span>
          <Button variant="secondary" disabled={!penaltiesQ.data.next} onClick={()=>go(page+1)}>Next</Button>
        </div>
      )}
    </div>
  )
}
export default ListProductPenalties
