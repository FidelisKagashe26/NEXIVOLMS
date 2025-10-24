import React from 'react'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'

interface Props {
  open: boolean
  onClose(): void
  onApprove(): Promise<void> | void
  loading?: boolean
}
const ApproveLoanModal: React.FC<Props> = ({ open, onClose, onApprove, loading }) => {
  return (
    <Modal open={open} title="Approve Loan" onClose={onClose} actions={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={()=>void onApprove()} disabled={loading}>{loading ? 'Approving…' : 'Approve'}</Button>
      </>
    }>
      <p>Are you sure you want to approve this loan?</p>
    </Modal>
  )
}
export default ApproveLoanModal
