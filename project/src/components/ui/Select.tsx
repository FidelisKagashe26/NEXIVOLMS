import React from 'react'

export interface Option { value: string; label: string }
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: Option[]
}

export const Select: React.FC<SelectProps> = ({ label, options, className='', required, ...rest }) => (
  <label className="block">
    {label && (
      <span className="block mb-1 text-sm text-gray-600">
        {label}
        {required ? <span className="text-red-600 ml-0.5">*</span> : null}
      </span>
    )}
    <select className={`w-full bg-white dark:bg-gray-900 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${className}`} required={required} {...rest}>
      <option value="">-- Select --</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
)
