import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createLoan } from '../api'
import LoanForm from '../components/LoanForm'
import type { LoanCreate } from '../types'

const NewLoan: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: LoanCreate) => createLoan(payload),
    onSuccess: () => nav('/loans', { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Loan</h1>
      <LoanForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewLoan
