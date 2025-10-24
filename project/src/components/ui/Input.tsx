import React from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input: React.FC<InputProps> = ({ label, error, className='', ...rest }) => (
  <label className="block">
    {label && <span className="block mb-1 text-sm text-gray-600">{label}</span>}
    <input className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${className}`} {...rest}/>
    {error && <span className="text-sm text-red-600">{error}</span>}
  </label>
)
