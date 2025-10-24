import React from 'react'
import { Button } from './Button'

interface ModalProps {
  open: boolean
  title: string
  onClose(): void
  actions?: React.ReactNode
  children: React.ReactNode
}

export const Modal: React.FC<ModalProps> = ({ open, title, onClose, actions, children }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="card w-full max-w-lg">
        <div className="card-p border-b flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </div>
        <div className="card-p">{children}</div>
        {actions && <div className="card-p border-t flex justify-end gap-2">{actions}</div>}
      </div>
    </div>
  )
}
