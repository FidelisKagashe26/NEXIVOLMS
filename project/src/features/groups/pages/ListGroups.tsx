import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listGroups, deleteGroup } from '../api'
import type { GroupDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListGroups: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['groups',{page:1}], queryFn: ()=>listGroups({page:1}) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteGroup(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['groups'] }) }
  })
  const rows: GroupDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Groups</h1>
        <HasPermission anyOf={['Groupsapp | group | Can add group']}>
          <Link to="/groups/new"><Button>New Group</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<GroupDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No groups" action={
            <HasPermission anyOf={['Groupsapp | group | Can add group']}>
              <Link to="/groups/new"><Button>Create group</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <Link to={`/groups/${r.id}`} className="underline">View</Link>
                  <HasPermission allOf={['Groupsapp | group | Can change group']}>
                    <Link to={`/groups/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Groupsapp | group | Can delete group']}>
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
export default ListGroups
