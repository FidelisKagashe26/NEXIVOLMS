import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listAttendance, deleteAttendance } from '../api'
import type { AttendanceDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListAttendance: React.FC = () => {
  const [params] = useSearchParams()
  const byMeeting = params.get('meeting') ?? undefined

  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['attendance',{page:1, meeting: byMeeting}],
    queryFn: ()=>listAttendance({page:1, meeting: byMeeting})
  })
  const remove = useMutation({
    mutationFn: (id: string) => deleteAttendance(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['attendance'] }) }
  })
  const rows: AttendanceDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Attendance</h1>
        <HasPermission anyOf={['Groupsapp | attendance | Can add attendance']}>
          <Link to="/attendance/new"><Button>New Attendance</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<AttendanceDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No attendance records" action={
            <HasPermission anyOf={['Groupsapp | attendance | Can add attendance']}>
              <Link to="/attendance/new"><Button>Create attendance</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'meeting', header: 'Meeting ID' },
            { key: 'client', header: 'Client ID' },
            { key: 'status', header: 'Status' },
            { key: 'remark', header: 'Remark' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Groupsapp | attendance | Can change attendance']}>
                    <Link to={`/attendance/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Groupsapp | attendance | Can delete attendance']}>
                    <button className="text-red-600 underline" onClick={()=>remove.mutate(r.id)}>Delete</button>
                  </HasPermission>
                </div>
              )
            }
          ]}
        />
      )}
    </div>
  )
}
export default ListAttendance
