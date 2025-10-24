import React, { useState } from 'react'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Input } from '../../../components/ui/Input'
import type { RepayPayload } from '../types'

interface Props {
  open: boolean
  onClose(): void
  onRepay(payload: RepayPayload): Promise<void> | void
  loading?: boolean
}
const RepayLoanModal: React.FC<Props> = ({ open, onClose, onRepay, loading }) => {
  const [happened_on, setDate] = useState<string>('')
  const [amount, setAmount] = useState<string>('0.00')

  return (
    <Modal open={open} title="Record Repayment" onClose={onClose} actions={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={()=>void onRepay({ happened_on, amount })} disabled={loading || !happened_on || !amount}>
          {loading ? 'Saving…' : 'Save'}
        </Button>
      </>
    }>
      <div className="space-y-3">
        <DatePicker label="Date" value={happened_on} onChange={(e)=>setDate(e.target.value)} />
        <Input label="Amount" value={amount} onChange={(e)=>setAmount(e.target.value)} />
      </div>
    </Modal>
  )
}
export default RepayLoanModal
