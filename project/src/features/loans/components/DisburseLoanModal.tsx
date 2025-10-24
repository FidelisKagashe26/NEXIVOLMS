import React, { useState } from 'react'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Input } from '../../../components/ui/Input'
import type { DisbursePayload } from '../types'

interface Props {
  open: boolean
  onClose(): void
  onDisburse(payload: DisbursePayload): Promise<void> | void
  loading?: boolean
}
const DisburseLoanModal: React.FC<Props> = ({ open, onClose, onDisburse, loading }) => {
  const [happened_on, setDate] = useState<string>('')
  const [amount, setAmount] = useState<string>('')

  return (
    <Modal open={open} title="Disburse Loan" onClose={onClose} actions={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={()=>void onDisburse({ happened_on, amount: amount || undefined })} disabled={loading || !happened_on}>
          {loading ? 'Disbursing…' : 'Disburse'}
        </Button>
      </>
    }>
      <div className="space-y-3">
        <DatePicker label="Date" value={happened_on} onChange={(e)=>setDate(e.target.value)} />
        <Input label="Amount (optional)" value={amount} onChange={(e)=>setAmount(e.target.value)} />
      </div>
    </Modal>
  )
}
export default DisburseLoanModal
