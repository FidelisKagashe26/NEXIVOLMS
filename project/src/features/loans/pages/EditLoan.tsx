import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getLoan, updateLoan } from '../api'
import LoanForm from '../components/LoanForm'
import type { LoanCreate } from '../types'

const EditLoan: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['loan', id], queryFn: ()=> getLoan(id!) })
  const mut = useMutation({
    mutationFn: (payload: LoanCreate) => updateLoan(id!, payload),
    onSuccess: () => nav('/loans', { replace: true })
  })

  if (isLoading || !data) return <div>Loading…</div>

  const initial: LoanCreate = {
    code: data.code,
    branch: data.branch,
    client: data.client,
    group: data.group,
    product: data.product,
    principal: data.principal,
    term: data.term,
    start_date: data.start_date,
    guarantors: [],
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Loan</h1>
      <LoanForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditLoan
