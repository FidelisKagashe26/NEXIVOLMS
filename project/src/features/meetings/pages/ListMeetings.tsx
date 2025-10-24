import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listMeetings, deleteMeeting } from '../api'
import type { MeetingDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListMeetings: React.FC = () => {
  const [params] = useSearchParams()
  const byGroup = params.get('group') ?? undefined

  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['meetings',{page:1, group: byGroup}],
    queryFn: ()=>listMeetings({page:1, group: byGroup})
  })
  const remove = useMutation({
    mutationFn: (id: string) => deleteMeeting(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['meetings'] }) }
  })
  const rows: MeetingDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Meetings</h1>
        <HasPermission anyOf={['Groupsapp | meeting | Can add meeting']}>
          <Link to="/meetings/new"><Button>New Meeting</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<MeetingDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No meetings" action={
            <HasPermission anyOf={['Groupsapp | meeting | Can add meeting']}>
              <Link to="/meetings/new"><Button>Create meeting</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'group', header: 'Group ID' },
            { key: 'scheduled_at', header: 'Scheduled At' },
            { key: 'location', header: 'Location' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Groupsapp | meeting | Can change meeting']}>
                    <Link to={`/meetings/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Groupsapp | meeting | Can delete meeting']}>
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
export default ListMeetings
