import React, { useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import type { UserCreate } from '../types'

interface Props {
  initial?: UserCreate
  onSubmit(values: UserCreate): Promise<void> | void
  submitting?: boolean
}
const defaultVals: UserCreate = { email: '', first_name: '', last_name: '', phone: '', is_active: true }

const UserForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [values, setValues] = useState<UserCreate>({ ...defaultVals, ...(initial ?? {}) })

  function set<K extends keyof UserCreate>(key: K, val: UserCreate[K]) {
    setValues((v) => ({ ...v, [key]: val }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    void onSubmit(values)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Email" type="email" required value={values.email} onChange={(e)=>set('email', e.target.value)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="First name" value={values.first_name ?? ''} onChange={(e)=>set('first_name', e.target.value)} />
        <Input label="Last name" value={values.last_name ?? ''} onChange={(e)=>set('last_name', e.target.value)} />
      </div>
      <Input label="Phone" value={values.phone ?? ''} onChange={(e)=>set('phone', e.target.value)} />
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={values.is_active ?? true} onChange={(e)=>set('is_active', e.target.checked)} />
        <span>Active</span>
      </label>
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
      </div>
    </form>
  )
}
export default UserForm
