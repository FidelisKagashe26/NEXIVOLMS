import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createLoanProduct } from '../api'
import LoanProductForm from '../components/LoanProductForm'
import type { LoanProductCreate } from '../types'

const NewLoanProduct: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: LoanProductCreate) => createLoanProduct(payload),
    onSuccess: () => nav('/products/loan-products', { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Loan Product</h1>
      <LoanProductForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewLoanProduct
