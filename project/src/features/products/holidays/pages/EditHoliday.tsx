import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getHoliday, updateHoliday } from '../api'
import HolidayForm from '../components/HolidayForm'
import type { HolidayCreate } from '../types'

const EditHoliday: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const holidayQ = useQuery({ queryKey: ['holiday', id], queryFn: ()=> getHoliday(id!) })
  const mut = useMutation({
    mutationFn: (payload: HolidayCreate) => updateHoliday(id!, payload),
    onSuccess: () => nav('/products/holidays', { replace: true })
  })

  if (holidayQ.isLoading || !holidayQ.data) return <div>Loading…</div>

  const initial: HolidayCreate = { date: holidayQ.data.date, name: holidayQ.data.name }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Holiday</h1>
      <HolidayForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditHoliday
