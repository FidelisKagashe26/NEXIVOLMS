import React, { useState } from 'react'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { Button } from '../../../../components/ui/Button'
import type { ProductFeeCreate } from '../types'

const amountTypeOpts = [
  { value: 'FIXED', label: 'Fixed amount' },
  { value: 'PCT_PRINCIPAL', label: '% of principal' },
]
const timingOpts = [
  { value: 'UPFRONT', label: 'Upfront (disbursement)' },
  { value: 'EACH_INSTALLMENT', label: 'Each installment' },
]

interface Props {
  initial?: ProductFeeCreate
  onSubmit(values: ProductFeeCreate): Promise<void> | void
  submitting?: boolean
}

const defaults: ProductFeeCreate = { name: '', amount_type: 'FIXED', amount: '0.00', timing: 'UPFRONT' }

const ProductFeeForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<ProductFeeCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof ProductFeeCreate>(k: K, val: ProductFeeCreate[K]) => setV(s => ({ ...s, [k]: val }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Name" value={v.name} onChange={(e)=>set('name', e.target.value)} required />
        <Select label="Amount Type" value={v.amount_type} onChange={(e)=>set('amount_type', e.target.value as ProductFeeCreate['amount_type'])} options={amountTypeOpts} />
        <Input label="Amount (if % write e.g. 2.5)" value={v.amount} onChange={(e)=>set('amount', e.target.value)} required />
        <Select label="Timing" value={v.timing} onChange={(e)=>set('timing', e.target.value as ProductFeeCreate['timing'])} options={timingOpts} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default ProductFeeForm
