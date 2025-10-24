import React, { useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import type { LoanCreate } from '../types'

interface Props {
  initial?: LoanCreate
  onSubmit(values: LoanCreate): Promise<void> | void
  submitting?: boolean
}

const defaults: LoanCreate = {
  branch: null,
  client: null,
  group: null,
  product: '' as unknown as string,
  principal: '0.00',
  term: 12,
  start_date: '',
  guarantors: [],
}

const LoanForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [values, setValues] = useState<LoanCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof LoanCreate>(k: K, v: LoanCreate[K]) => setValues(s => ({ ...s, [k]: v }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(values) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Code (optional)" value={values.code ?? ''} onChange={(e)=>set('code', e.target.value)} />
        <Input label="Product ID (UUID)" value={values.product} onChange={(e)=>set('product', e.target.value as unknown as string)} required />
        <Input label="Branch ID (UUID or empty)" value={values.branch ?? ''} onChange={(e)=>set('branch', e.target.value || null)} />
        <Input label="Client ID (UUID or empty)" value={values.client ?? ''} onChange={(e)=>set('client', e.target.value || null)} />
        <Input label="Group ID (UUID or empty)" value={values.group ?? ''} onChange={(e)=>set('group', e.target.value || null)} />
        <Input label="Principal" value={values.principal} onChange={(e)=>set('principal', e.target.value)} required />
        <Input label="Term (# periods)" type="number" value={values.term} onChange={(e)=>set('term', Number(e.target.value))} required />
        <Input label="Start Date" type="date" value={values.start_date ?? ''} onChange={(e)=>set('start_date', e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default LoanForm
