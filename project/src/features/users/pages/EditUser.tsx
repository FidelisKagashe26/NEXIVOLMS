import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getUser, updateUser } from '../api'
import UserForm from '../components/UserForm'
import type { UserCreate } from '../types'

const EditUser: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['user', id], queryFn: ()=> getUser(id!) })
  const mut = useMutation({
    mutationFn: (payload: UserCreate) => updateUser(id!, payload),
    onSuccess: () => nav('/users', { replace: true })
  })

  if (isLoading || !data) return <div>Loading…</div>

  const initial: UserCreate = {
    email: data.email,
    first_name: data.first_name,
    last_name: data.last_name,
    phone: data.phone,
    is_active: data.is_active,
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit User</h1>
      <UserForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditUser
