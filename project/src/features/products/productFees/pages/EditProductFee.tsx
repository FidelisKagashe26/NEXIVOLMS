import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getProductFee, updateProductFee } from '../api'
import ProductFeeForm from '../components/ProductFeeForm'
import type { ProductFeeCreate } from '../types'

const EditProductFee: React.FC = () => {
  const { productId, id } = useParams<{ productId: string; id: string }>()
  const nav = useNavigate()
  const feeQ = useQuery({ queryKey: ['productFee', id], queryFn: ()=> getProductFee(id!) })
  const mut = useMutation({
    mutationFn: (payload: ProductFeeCreate) => updateProductFee(id!, payload),
    onSuccess: () => nav(`/products/loan-products/${productId}/fees`, { replace: true })
  })
  if (feeQ.isLoading || !feeQ.data) return <div>Loading…</div>
  const initial: ProductFeeCreate = {
    name: feeQ.data.name,
    amount_type: feeQ.data.amount_type,
    amount: feeQ.data.amount,
    timing: feeQ.data.timing
  }
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Product Fee</h1>
      <ProductFeeForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditProductFee
