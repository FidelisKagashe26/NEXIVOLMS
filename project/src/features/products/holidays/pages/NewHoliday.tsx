import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createHoliday } from '../api'
import HolidayForm from '../components/HolidayForm'
import type { HolidayCreate } from '../types'

const NewHoliday: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: HolidayCreate) => createHoliday(payload),
    onSuccess: () => nav('/products/holidays', { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Holiday</h1>
      <HolidayForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewHoliday
