import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createTenant } from '../api'
import TenantForm from '../components/TenantForm'
import type { TenantCreate } from '../types'

const NewTenant: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: TenantCreate) => createTenant(payload),
    onSuccess: () => nav('/tenants', { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Tenant</h1>
      <TenantForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewTenant
