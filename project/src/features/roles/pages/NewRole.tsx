import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createRole } from '../api'
import RoleForm from '../components/RoleForm'
import type { RoleCreate } from '../types'

const NewRole: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: RoleCreate) => createRole(payload),
    onSuccess: () => nav('/roles', { replace: true })
  })

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Role</h1>
      <RoleForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewRole
