import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getBranch, updateBranch } from '../api'
import BranchForm from '../components/BranchForm'
import type { BranchCreate } from '../types'

const EditBranch: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['branch', id], queryFn: ()=> getBranch(id!) })
  const mut = useMutation({
    mutationFn: (payload: BranchCreate) => updateBranch(id!, payload),
    onSuccess: () => nav('/branches', { replace: true })
  })
  if (isLoading || !data) return <div>Loading…</div>
  const initial: BranchCreate = { name: data.name, code: data.code }
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Branch</h1>
      <BranchForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditBranch
