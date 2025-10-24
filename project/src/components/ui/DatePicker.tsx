import React from 'react'
import { Input } from './Input'

interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}
export const DatePicker: React.FC<DatePickerProps> = ({ label, ...rest }) => (
  <Input type="date" label={label} {...rest} />
)
