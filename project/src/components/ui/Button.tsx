import React from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const styles: Record<Variant, string> = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
  secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
  ghost: 'bg-transparent text-gray-700 hover:bg-gray-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
}

export const Button: React.FC<ButtonProps> = ({ variant='primary', className='', ...rest }) => {
  return <button className={`px-4 py-2 rounded-lg font-medium disabled:opacity-50 ${styles[variant]} ${className}`} {...rest} />
}
