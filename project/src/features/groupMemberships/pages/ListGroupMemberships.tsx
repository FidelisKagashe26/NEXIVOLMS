import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listGroupMemberships, deleteGroupMembership } from '../api'
import type { GroupMembershipDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListGroupMemberships: React.FC = () => {
  const [params] = useSearchParams()
  const byGroup = params.get('group') ?? undefined

  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['groupMemberships',{page:1, group: byGroup}],
    queryFn: ()=>listGroupMemberships({page:1, group: byGroup})
  })
  const remove = useMutation({
    mutationFn: (id: string) => deleteGroupMembership(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['groupMemberships'] }) }
  })
  const rows: GroupMembershipDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Group Memberships</h1>
        <HasPermission anyOf={['Groupsapp | group membership | Can add group membership']}>
          <Link to="/group-memberships/new"><Button>New Membership</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<GroupMembershipDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No memberships" action={
            <HasPermission anyOf={['Groupsapp | group membership | Can add group membership']}>
              <Link to="/group-memberships/new"><Button>Create membership</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'group', header: 'Group ID' },
            { key: 'client', header: 'Client ID' },
            { key: 'role', header: 'Role' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Groupsapp | group membership | Can change group membership']}>
                    <Link to={`/group-memberships/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Groupsapp | group membership | Can delete group membership']}>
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
export default ListGroupMemberships
