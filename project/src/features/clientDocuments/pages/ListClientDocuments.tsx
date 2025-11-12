import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listClientDocuments, deleteClientDocument } from '../api';
import type { ClientDocumentDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';
import HasPermission from '../../../components/guard/HasPermission';

const ListClientDocuments: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const page  = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;
  const doc_type = (params.get('doc_type') || undefined) as
    | 'NIDA' | 'TIN_CERT' | 'PHOTO' | 'AGREEMENT' | 'OTHER' | undefined;

  const clientId = params.get('client') || undefined;

  const qc = useQueryClient();

  const docsQ = useQuery({
    queryKey: ['client-documents', { page, search, doc_type, client: clientId }],
    queryFn: () => listClientDocuments({ page, search, doc_type, client: clientId }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteClientDocument(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['client-documents'] });

      const current = qc.getQueryData<{ results: ClientDocumentDTO[] }>([
        'client-documents',
        { page, search, doc_type, client: clientId },
      ]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: ClientDocumentDTO[] = docsQ.data?.results ?? [];

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get('q') || '');
    const next = new URLSearchParams(params);
    if (term) next.set('search', term); else next.delete('search');
    next.set('page', '1');
    setParams(next, { replace: true });
  };

  const filterType = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = new URLSearchParams(params);
    if (e.target.value) next.set('doc_type', e.target.value);
    else next.delete('doc_type');
    next.set('page', '1');
    setParams(next, { replace: true });
  };

  const goto = (p: number) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Client Documents</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              name="q"
              defaultValue={search}
              placeholder="Search title…"
              className="border rounded px-3 py-2"
            />
            <select
              className="border rounded px-3 py-2"
              value={doc_type ?? ''}
              onChange={filterType}
              aria-label="Filter by type"
            >
              <option value="">All types</option>
              <option value="NIDA">NIDA</option>
              <option value="TIN_CERT">TIN Certificate</option>
              <option value="PHOTO">Photo</option>
              <option value="AGREEMENT">Agreement</option>
              <option value="OTHER">Other</option>
            </select>
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="clients.add_clientdocument">
            <Link to="/client-documents/new"><Button>New Document</Button></Link>
          </HasPermission>
        </div>
      </div>

      {docsQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<ClientDocumentDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={
            <EmptyState
              title={search ? 'No documents match your search' : 'No documents'}
              action={
                <HasPermission perm="clients.add_clientdocument">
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
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <HasPermission perm="clients.change_clientdocument">
                    <Link to={`/client-documents/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="clients.delete_clientdocument">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={()=>remove.mutate(r.id)}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                  </HasPermission>
                </div>
              ),
            },
          ]}
        />
      )}

      {!!docsQ.data && (docsQ.data.next || docsQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!docsQ.data.previous || page <= 1}
            onClick={() => goto(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!docsQ.data.next}
            onClick={() => goto(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListClientDocuments;
