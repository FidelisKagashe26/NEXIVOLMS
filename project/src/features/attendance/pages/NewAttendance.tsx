import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createAttendance } from '../api'
import AttendanceForm from '../components/AttendanceForm'
import type { AttendanceCreate } from '../types'

const NewAttendance: React.FC = () => {
  const nav = useNavigate()
  const mut = useMutation({
    mutationFn: (payload: AttendanceCreate) => createAttendance(payload),
    onSuccess: () => nav('/attendance', { replace: true })
  })
  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Attendance</h1>
      <AttendanceForm onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default NewAttendance
