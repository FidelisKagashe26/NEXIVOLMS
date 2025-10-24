import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getLoanProduct, updateLoanProduct } from '../api'
import LoanProductForm from '../components/LoanProductForm'
import type { LoanProductCreate } from '../types'

const EditLoanProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['loanProduct', id], queryFn: ()=> getLoanProduct(id!) })
  const mut = useMutation({
    mutationFn: (payload: LoanProductCreate) => updateLoanProduct(id!, payload),
    onSuccess: () => nav('/products/loan-products', { replace: true })
  })

  if (isLoading || !data) return <div>Loading…</div>

  const initial: LoanProductCreate = {
    name: data.name, code: data.code,
    interest_method: data.interest_method,
    interest_rate_apy: data.interest_rate_apy,
    period_unit: data.period_unit,
    min_term: data.min_term, max_term: data.max_term,
    grace_principal: data.grace_principal, grace_interest: data.grace_interest,
    day_count: data.day_count, notes: data.notes
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Loan Product</h1>
      <LoanProductForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditLoanProduct
