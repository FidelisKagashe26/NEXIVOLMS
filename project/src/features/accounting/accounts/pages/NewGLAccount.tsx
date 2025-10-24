import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import GLAccountForm from '../components/GLAccountForm'
import { createGLAccount } from '../../accounts/api'
import type { GLAccountCreate } from '../types'

const NewGLAccount: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: GLAccountCreate) => createGLAccount(payload),
    onSuccess: () => nav('/accounting/gl-accounts', { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New GL Account</h1>
      <GLAccountForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewGLAccount
