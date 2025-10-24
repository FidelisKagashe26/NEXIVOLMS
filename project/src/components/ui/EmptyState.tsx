import React from 'react'

interface EmptyProps {
  title?: string
  subtitle?: string
  action?: React.ReactNode
}
export const EmptyState: React.FC<EmptyProps> = ({ title='No data', subtitle, action }) => (
  <div className="text-center p-10 text-gray-500">
    <div className="text-lg font-semibold">{title}</div>
    {subtitle && <div className="mt-1">{subtitle}</div>}
    {action && <div className="mt-4">{action}</div>}
  </div>
)
