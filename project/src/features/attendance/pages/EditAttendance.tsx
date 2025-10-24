import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getAttendance, updateAttendance } from '../api'
import AttendanceForm from '../components/AttendanceForm'
import type { AttendanceCreate } from '../types'

const EditAttendance: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['attendanceItem', id], queryFn: ()=> getAttendance(id!) })
  const mut = useMutation({
    mutationFn: (payload: AttendanceCreate) => updateAttendance(id!, payload),
    onSuccess: () => nav('/attendance', { replace: true })
  })
  if (isLoading || !data) return <div>Loading…</div>

  const initial: AttendanceCreate = {
    meeting: data.meeting,
    client: data.client,
    status: data.status,
    remark: data.remark,
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Attendance</h1>
      <AttendanceForm initial={initial} onSubmit={(v)=>mut.mutate(v)} submitting={mut.isPending}/>
    </div>
  )
}
export default EditAttendance
