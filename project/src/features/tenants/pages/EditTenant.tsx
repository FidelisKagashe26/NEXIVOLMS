import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getTenant, updateTenant } from '../api'
import TenantForm from '../components/TenantForm'
import type { TenantCreate } from '../types'

const EditTenant: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['tenant', id], queryFn: ()=> getTenant(id!) })
  const mut = useMutation({
    mutationFn: (payload: TenantCreate) => updateTenant(id!, payload),
    onSuccess: () => nav('/tenants', { replace: true })
  })
  if (isLoading || !data) return <div>Loading…</div>
  const initial: TenantCreate = {
    name: data.name, code: data.code,
    primary_color: data.primary_color, secondary_color: data.secondary_color, sender_id: data.sender_id
  }
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Tenant</h1>
      <TenantForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditTenant
