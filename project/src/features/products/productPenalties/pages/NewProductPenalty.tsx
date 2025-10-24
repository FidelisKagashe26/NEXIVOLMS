import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createProductPenalty } from '../api'
import ProductPenaltyForm from '../components/ProductPenaltyForm'
import type { ProductPenaltyCreate } from '../types'

const NewProductPenalty: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: ProductPenaltyCreate) => createProductPenalty(productId!, payload),
    onSuccess: () => nav(`/products/loan-products/${productId}/penalties`, { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Product Penalty</h1>
      <ProductPenaltyForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewProductPenalty
