import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getRole, updateRole } from '../api'
import RoleForm from '../components/RoleForm'
import type { RoleCreate } from '../types'

const EditRole: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['role', id], queryFn: ()=> getRole(id!) })
  const mut = useMutation({
    mutationFn: (payload: RoleCreate) => updateRole(id!, payload),
    onSuccess: () => nav('/roles', { replace: true })
  })

  if (isLoading || !data) return <div>Loading…</div>

  const initial: RoleCreate = { name: data.name, permissions: data.permissions }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Role</h1>
      <RoleForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditRole
