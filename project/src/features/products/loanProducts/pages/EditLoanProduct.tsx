import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getLoanProduct, updateLoanProduct } from '../api'
import LoanProductForm from '../components/LoanProductForm'
import type { LoanProductCreate } from '../types'

const EditLoanProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const productQ = useQuery({ queryKey: ['loanProduct', id], queryFn: ()=> getLoanProduct(id!) })
  const mut = useMutation({
    mutationFn: (payload: LoanProductCreate) => updateLoanProduct(id!, payload),
    onSuccess: () => nav('/products/loan-products', { replace: true })
  })

  if (productQ.isLoading || !productQ.data) return <div>Loading…</div>

  const d = productQ.data
  const initial: LoanProductCreate = {
    name: d.name, code: d.code,
    interest_method: d.interest_method,
    interest_rate_apy: d.interest_rate_apy,
    period_unit: d.period_unit,
    min_term: d.min_term, max_term: d.max_term,
    grace_principal: d.grace_principal, grace_interest: d.grace_interest,
    day_count: d.day_count, notes: d.notes
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Loan Product</h1>
      <LoanProductForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditLoanProduct
