import React, { useState } from 'react'
import { Input } from '../../../../components/ui/Input'
import { Button } from '../../../../components/ui/Button'
import type { ProductPenaltyCreate } from '../types'

interface Props {
  initial?: ProductPenaltyCreate
  onSubmit(values: ProductPenaltyCreate): Promise<void> | void
  submitting?: boolean
}
const defaults: ProductPenaltyCreate = { name: '', per_diem_pct: '0.0000', cap_pct_of_outstanding: '' }

const ProductPenaltyForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<ProductPenaltyCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof ProductPenaltyCreate>(k: K, val: ProductPenaltyCreate[K]) => setV(s => ({ ...s, [k]: val }))

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Name" value={v.name} onChange={(e)=>set('name', e.target.value)} required />
        <Input label="Per Diem % (decimal, e.g. 0.001)" value={v.per_diem_pct} onChange={(e)=>set('per_diem_pct', e.target.value)} required />
        <Input label="Cap % of Outstanding (optional)" value={v.cap_pct_of_outstanding ?? ''} onChange={(e)=>set('cap_pct_of_outstanding', e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default ProductPenaltyForm
