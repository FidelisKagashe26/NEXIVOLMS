import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listClients, deleteClient } from '../api';
import type { ClientDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';
import HasPermission from '../../../components/guard/HasPermission';

const ListClients: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;

  const qc = useQueryClient();

  const clientsQ = useQuery({
    queryKey: ['clients', { page, search }],
    queryFn: () => listClients<ClientDTO>({ page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => deleteClient(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['clients'] });
      const current = qc.getQueryData<{ results: ClientDTO[] }>(['clients', { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: ClientDTO[] = clientsQ.data?.results ?? [];
  const fullName = (r: ClientDTO) => `${r.first_name ?? ''}${r.last_name ? ` ${r.last_name}` : ''}`;

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get('q') || '');
    const next = new URLSearchParams(params);
    if (term) next.set('search', term); else next.delete('search');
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
        <h1 className="text-xl font-semibold">Clients</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              name="q"
              defaultValue={search}
              placeholder="Search…"
              className="border rounded px-3 py-2"
            />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="clients.add_client">
            <Link to="/clients/new"><Button>New Client</Button></Link>
          </HasPermission>
        </div>
      </div>

      {clientsQ.isLoading ? (
        <div>Loading...</div>
      ) : (
        <Table<ClientDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? 'No clients match your search' : 'No clients'}
              action={
                <HasPermission perm="clients.add_client">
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
                  <HasPermission perm="clients.change_client">
                    <Link to={`/clients/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="clients.delete_client">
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

      {!!clientsQ.data && (clientsQ.data.next || clientsQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!clientsQ.data.previous || page <= 1}
            onClick={() => goto(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!clientsQ.data.next}
            onClick={() => goto(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
export default ListClients;
