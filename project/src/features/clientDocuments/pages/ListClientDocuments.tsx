import React from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listClientDocuments, deleteClientDocument } from '../api'
import type { ClientDocumentDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { HasPermission } from '../../../components/guard/HasPermission'

const ListClientDocuments: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['client-documents', { page: 1 }],
    queryFn: () => listClientDocuments({ page: 1 }),
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteClientDocument(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['client-documents'] }) },
  })

  const rows: ClientDocumentDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Client Documents</h1>
        <HasPermission anyOf={['Clients | client document | Can add client document']}>
          <Link to="/client-documents/new"><Button>New Document</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<ClientDocumentDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={
            <EmptyState
              title="No documents"
              action={
                <HasPermission anyOf={['Clients | client document | Can add client document']}>
                  <Link to="/client-documents/new"><Button>Create document</Button></Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'title', header: 'Title' },
            { key: 'doc_type', header: 'Type' },
            { key: 'client', header: 'Client ID' },
            { key: 'created_at', header: 'Created' },
            {
              key: 'actions', header: 'Actions', render: (r) => (
                <div className="flex gap-2 text-sm">
                  <HasPermission allOf={['Clients | client document | Can change client document']}>
                    <Link to={`/client-documents/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Clients | client document | Can delete client document']}>
                    <button
                      className="text-red-600 underline"
                      onClick={()=>remove.mutate(r.id)}
                    >
                      Delete
                    </button>
                  </HasPermission>
                </div>
              )
            },
          ]}
        />
      )}
    </div>
  )
}
export default ListClientDocuments
