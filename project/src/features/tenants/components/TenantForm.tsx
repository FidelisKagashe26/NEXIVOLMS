import React, { useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import type { TenantCreate } from '../types'

interface Props {
  initial?: TenantCreate
  onSubmit(values: TenantCreate): Promise<void> | void
  submitting?: boolean
}
const defaults: TenantCreate = { name: '', code: '', primary_color: '', secondary_color: '', sender_id: '' }

const TenantForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<TenantCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof TenantCreate>(k: K, val: TenantCreate[K]) => setV(s => ({ ...s, [k]: val }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Name" value={v.name} onChange={(e)=>set('name', e.target.value)} required />
        <Input label="Code" value={v.code} onChange={(e)=>set('code', e.target.value)} required />
        <Input label="Primary Color" value={v.primary_color ?? ''} onChange={(e)=>set('primary_color', e.target.value)} />
        <Input label="Secondary Color" value={v.secondary_color ?? ''} onChange={(e)=>set('secondary_color', e.target.value)} />
        <Input label="Sender ID (SMS, max 11 chars)" value={v.sender_id ?? ''} maxLength={11} onChange={(e)=>set('sender_id', e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default TenantForm
