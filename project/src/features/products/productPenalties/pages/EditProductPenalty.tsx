import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getProductPenalty, updateProductPenalty } from '../api'
import ProductPenaltyForm from '../components/ProductPenaltyForm'
import type { ProductPenaltyCreate } from '../types'

const EditProductPenalty: React.FC = () => {
  const { productId, id } = useParams<{ productId: string; id: string }>()
  const nav = useNavigate()
  const penaltyQ = useQuery({ queryKey: ['productPenalty', id], queryFn: ()=> getProductPenalty(id!) })
  const mut = useMutation({
    mutationFn: (payload: ProductPenaltyCreate) => updateProductPenalty(id!, payload),
    onSuccess: () => nav(`/products/loan-products/${productId}/penalties`, { replace: true })
  })
  if (penaltyQ.isLoading || !penaltyQ.data) return <div>Loading…</div>
  const initial: ProductPenaltyCreate = {
    name: penaltyQ.data.name,
    per_diem_pct: penaltyQ.data.per_diem_pct,
    cap_pct_of_outstanding: penaltyQ.data.cap_pct_of_outstanding ?? ''
  }
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Product Penalty</h1>
      <ProductPenaltyForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditProductPenalty
