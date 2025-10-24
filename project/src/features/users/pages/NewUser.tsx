import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createUser } from '../api'
import UserForm from '../components/UserForm'
import type { UserCreate } from '../types'

const NewUser: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: UserCreate) => createUser(payload),
    onSuccess: () => nav('/users', { replace: true })
  })

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New User</h1>
      <UserForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewUser
