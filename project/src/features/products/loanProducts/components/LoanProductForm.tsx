import React, { useState } from 'react'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { Button } from '../../../../components/ui/Button'
import type { LoanProductCreate } from '../types'

const interestMethodOpts = [
  { value: 'FLAT', label: 'Flat' },
  { value: 'REDUCING', label: 'Reducing' },
]
const periodUnitOpts = [
  { value: 'WEEK', label: 'Week' },
  { value: 'MONTH', label: 'Month' },
]
const dayCountOpts = [
  { value: '', label: '—' },
  { value: 'ACTUAL_365', label: 'Actual/365' },
  { value: '30_360', label: '30/360' },
]

interface Props {
  initial?: LoanProductCreate
  onSubmit(values: LoanProductCreate): Promise<void> | void
  submitting?: boolean
}
const defaults: LoanProductCreate = {
  name: '', code: '', interest_method: 'FLAT', interest_rate_apy: '0.00', period_unit: 'MONTH',
  min_term: 1, max_term: 12, grace_principal: 0, grace_interest: 0, day_count: 'ACTUAL_365', notes: ''
}

const LoanProductForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<LoanProductCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof LoanProductCreate>(k: K, val: LoanProductCreate[K]) => setV(s => ({ ...s, [k]: val }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Name" value={v.name} onChange={(e)=>set('name', e.target.value)} required />
        <Input label="Code" value={v.code} onChange={(e)=>set('code', e.target.value)} required />
        <Select label="Interest Method" value={v.interest_method} onChange={(e)=>set('interest_method', e.target.value as LoanProductCreate['interest_method'])} options={interestMethodOpts} />
        <Input label="Annual Rate (decimal e.g. 0.24)" value={v.interest_rate_apy} onChange={(e)=>set('interest_rate_apy', e.target.value)} required />
        <Select label="Period Unit" value={v.period_unit} onChange={(e)=>set('period_unit', e.target.value as LoanProductCreate['period_unit'])} options={periodUnitOpts} />
        <Select label="Day Count" value={v.day_count ?? ''} onChange={(e)=>set('day_count', (e.target.value || undefined) as LoanProductCreate['day_count'])} options={dayCountOpts} />
        <Input label="Min Term" type="number" value={v.min_term ?? 0} onChange={(e)=>set('min_term', Number(e.target.value))} />
        <Input label="Max Term" type="number" value={v.max_term ?? 0} onChange={(e)=>set('max_term', Number(e.target.value))} />
        <Input label="Grace Principal (# periods)" type="number" value={v.grace_principal ?? 0} onChange={(e)=>set('grace_principal', Number(e.target.value))} />
        <Input label="Grace Interest (# periods)" type="number" value={v.grace_interest ?? 0} onChange={(e)=>set('grace_interest', Number(e.target.value))} />
        <Input label="Notes" value={v.notes ?? ''} onChange={(e)=>set('notes', e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default LoanProductForm
