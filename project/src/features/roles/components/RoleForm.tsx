import React, { useMemo, useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import type { RoleCreate } from '../types'

interface Props {
  initial?: RoleCreate
  onSubmit(values: RoleCreate): Promise<void> | void
  submitting?: boolean
}

const RoleForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [name, setName] = useState<string>(initial?.name ?? '')
  const [text, setText] = useState<string>((initial?.permissions ?? []).join('\\n'))

  const permissions = useMemo<string[]>(() =>
    text.split('\\n').map(s => s.trim()).filter(Boolean), [text])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    void onSubmit({ name, permissions })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Role name" value={name} onChange={(e)=>setName(e.target.value)} required />
      <label className="block">
        <span className="block mb-1 text-sm text-gray-600">Permissions (one per line)</span>
        <textarea
          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          rows={10}
          value={text}
          onChange={(e)=>setText(e.target.value)}
          placeholder="Users | user | Can view user
Users | user | Can add user
Users | user | Can change user
Users | user | Can delete user"
        />
        <div className="text-xs text-gray-500 mt-1">Use exact permission labels from your backend.</div>
      </label>
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
      </div>
    </form>
  )
}
export default RoleForm
