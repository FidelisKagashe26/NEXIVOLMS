import React, { useState } from 'react'
import { Input } from '../../../../components/ui/Input'
import { Button } from '../../../../components/ui/Button'
import type { HolidayCreate } from '../types'

interface Props {
  initial?: HolidayCreate
  onSubmit(values: HolidayCreate): Promise<void> | void
  submitting?: boolean
}

const defaults: HolidayCreate = { date: '', name: '' }

const HolidayForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [values, setValues] = useState<HolidayCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof HolidayCreate>(k: K, v: HolidayCreate[K]) => setValues(s => ({ ...s, [k]: v }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(values) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Date" type="date" value={values.date} onChange={(e)=>set('date', e.target.value)} required />
        <Input label="Name" value={values.name} onChange={(e)=>set('name', e.target.value)} required />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default HolidayForm
