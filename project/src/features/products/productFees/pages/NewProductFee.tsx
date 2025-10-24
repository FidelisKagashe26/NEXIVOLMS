import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createProductFee } from '../api'
import ProductFeeForm from '../components/ProductFeeForm'
import type { ProductFeeCreate } from '../types'

const NewProductFee: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: ProductFeeCreate) => createProductFee(productId!, payload),
    onSuccess: () => nav(`/products/loan-products/${productId}/fees`, { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Product Fee</h1>
      <ProductFeeForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewProductFee
