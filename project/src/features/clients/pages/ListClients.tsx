import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listClients, deleteClient } from '../api'
import type { ClientDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListClients: React.FC = () => {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['clients', { page: 1 }],
    queryFn: () => listClients({ page: 1 }),
  })

  const removeMut = useMutation({
    mutationFn: (id: string) => deleteClient(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['clients'] }) },
  })

  const rows: ClientDTO[] = data?.results ?? []
  const fullName = (r: ClientDTO) => `${r.first_name ?? ''}${r.last_name ? ` ${r.last_name}` : ''}`

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Clients</h1>
        <HasPermission anyOf={['Clients | client | Can add client']}>
          <Link to="/clients/new"><Button>New Client</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading...</div> : (
        <Table<ClientDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title="No clients"
              action={
                <HasPermission anyOf={['Clients | client | Can add client']}>
                  <Link to="/clients/new"><Button>Create client</Button></Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'client_type', header: 'Type' },
            { key: 'name', header: 'Name', render: (r) => r.client_type === 'PERSON' ? fullName(r) : (r.business_name ?? '') },
            { key: 'gender', header: 'Gender' },
            { key: 'phone', header: 'Phone' },
            { key: 'email', header: 'Email' },
            { key: 'risk_level', header: 'Risk' },
            { key: 'is_active', header: 'Active', render: (r) => r.is_active ? 'Yes' : 'No' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <Link to={`/clients/${r.id}`} className="underline">View</Link>
                  <HasPermission allOf={['Clients | client | Can change client']}>
                    <Link to={`/clients/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Clients | client | Can delete client']}>
                    <button
                      className="text-red-600 underline"
                      onClick={() => removeMut.mutate(r.id)}
                      disabled={removeMut.isPending}
                    >
                      {removeMut.isPending ? 'Deleting...' : 'Delete'}
                    </button>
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
export default ListClients
