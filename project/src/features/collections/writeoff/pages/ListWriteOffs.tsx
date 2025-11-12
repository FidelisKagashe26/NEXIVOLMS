import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listWriteOffs, deleteWriteOff } from '../api';
import type { WriteOffDTO } from '../types';
import { Table } from '../../../../components/ui/Table';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { Button } from '../../../../components/ui/Button';

const ListWriteOffs: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const happened_on = params.get('happened_on') || undefined;
  const loan = params.get('loan') || undefined;

  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ['writeoffs', { page, happened_on, loan }],
    queryFn: () => listWriteOffs({ page, happened_on, loan }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteWriteOff(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['writeoffs'] }),
  });

  const rows: WriteOffDTO[] = q.data?.results ?? [];

  const setFilter = (name: string, value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.set('page', '1');
    setParams(next, { replace: true });
  };

  const goto = (p: number) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    setParams(next, { replace: true });
  };

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-semibold">Collections — Write-offs</h1>
        <div className="flex gap-2">
          <label className="grid">
            <span className="text-sm text-gray-600">Happened On</span>
            <input
              className="border rounded px-3 py-2"
              type="date"
              value={happened_on ?? ''}
              onChange={(e) => setFilter('happened_on', e.target.value || undefined)}
            />
          </label>
          <label className="grid">
            <span className="text-sm text-gray-600">Loan</span>
            <input
              className="border rounded px-3 py-2"
              value={loan ?? ''}
              onChange={(e) => setFilter('loan', e.target.value || undefined)}
              placeholder="UUID"
            />
          </label>
          <Link to="/collections/writeoff/new"><Button>New Write-off</Button></Link>
        </div>
      </header>

      <div className="bg-white rounded-xl shadow p-4">
        {q.isLoading ? (
          <div>Loading…</div>
        ) : (
          <Table<WriteOffDTO>
            data={rows}
            getRowKey={(r) => r.id}
            empty={
              <EmptyState
                title="No write-offs"
                action={<Link to="/collections/writeoff/new"><Button>Create write-off</Button></Link>}
              />
            }
            columns={[
              { key: 'loan', header: 'Loan ID' },
              { key: 'happened_on', header: 'Happened On' },
              { key: 'reason', header: 'Reason' },
              {
                key: 'actions',
                header: 'Actions',
                render: (r) => (
                  <div className="flex gap-2 text-sm">
                    <Link to={`/collections/writeoff/${r.id}/edit`} className="underline">Edit</Link>
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => remove.mutate(r.id)}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                ),
              },
            ]}
          />
        )}

        {!!q.data && (q.data.next || q.data.previous) && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button variant="secondary" disabled={!q.data.previous || page <= 1} onClick={() => goto(page - 1)}>Prev</Button>
            <span className="text-sm">Page {page}</span>
            <Button variant="secondary" disabled={!q.data.next} onClick={() => goto(page + 1)}>Next</Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ListWriteOffs;
