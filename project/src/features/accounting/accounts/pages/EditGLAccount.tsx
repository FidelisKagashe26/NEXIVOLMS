import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import GLAccountForm from '../components/GLAccountForm'
import { getGLAccount, updateGLAccount } from '../../accounts/api'
import type { GLAccountCreate } from '../types'

const EditGLAccount: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['glAccount', id], queryFn: ()=> getGLAccount(id!) })
  const mut = useMutation({
    mutationFn: (payload: GLAccountCreate) => updateGLAccount(id!, payload),
    onSuccess: () => nav('/accounting/gl-accounts', { replace: true })
  })
  if (isLoading || !data) return <div>Loading…</div>

  const initial: GLAccountCreate = {
    code: data.code,
    name: data.name,
    type: data.type,
    is_contra: data.is_contra,
    parent_code: data.parent_code ?? '',
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit GL Account</h1>
      <GLAccountForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditGLAccount
