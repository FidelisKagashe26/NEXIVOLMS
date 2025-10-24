import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getProductFee, updateProductFee } from '../api'
import ProductFeeForm from '../components/ProductFeeForm'
import type { ProductFeeCreate } from '../types'

const EditProductFee: React.FC = () => {
  const { productId, id } = useParams<{ productId: string; id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['productFee', id], queryFn: ()=> getProductFee(id!) })
  const mut = useMutation({
    mutationFn: (payload: ProductFeeCreate) => updateProductFee(id!, payload),
    onSuccess: () => nav(`/products/loan-products/${productId}/fees`, { replace: true })
  })
  if (isLoading || !data) return <div>Loading…</div>
  const initial: ProductFeeCreate = { name: data.name, amount_type: data.amount_type, amount: data.amount, timing: data.timing }
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Product Fee</h1>
      <ProductFeeForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditProductFee
