import React, { useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import type { GroupCreate } from '../types'

interface Props {
  initial?: GroupCreate
  onSubmit(values: GroupCreate): Promise<void> | void
  submitting?: boolean
}

const defaults: GroupCreate = { code: '', name: '' }

const GroupForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<GroupCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof GroupCreate>(k: K, val: GroupCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Code" value={v.code} onChange={(e)=>set('code', e.target.value)} required />
        <Input label="Name" value={v.name} onChange={(e)=>set('name', e.target.value)} required />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default GroupForm
