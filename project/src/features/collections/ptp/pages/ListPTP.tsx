import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listPTP, deletePTP, markPTP } from '../api';
import type { PromiseToPayDTO, PTPStatus } from '../types';
import { Table } from '../../../../components/ui/Table';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { Button } from '../../../../components/ui/Button';

const ListPTP: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;
  const status = (params.get('status') as PTPStatus | null) || undefined;
  const expected = params.get('expected_date') || undefined;
  const loan = params.get('loan') || undefined;

  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ['ptp', { page, search, status, expected, loan }],
    queryFn: () => listPTP({ page, search, status, expected_date: expected, loan }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deletePTP(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ptp'] }),
  });

  const mark = useMutation({
    mutationFn: (p: { id: string; status: PTPStatus }) => markPTP(p.id, { status: p.status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ptp'] }),
  });

  const rows: PromiseToPayDTO[] = q.data?.results ?? [];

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
        <h1 className="text-2xl font-semibold">Collections — PTP</h1>
        <div className="flex gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFilter('search', String(fd.get('q') || ''));
            }}
            className="flex gap-2"
          >
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <Link to="/collections/ptp/new"><Button>New PTP</Button></Link>
        </div>
      </header>

      <div className="bg-white rounded-xl shadow p-4 space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <label className="grid">
            <span className="text-sm text-gray-600">Status</span>
            <select
              className="border rounded px-3 py-2"
              value={status ?? ''}
              onChange={(e) => setFilter('status', e.target.value || undefined)}
            >
              <option value="">—</option>
              <option value="OPEN">OPEN</option>
              <option value="KEPT">KEPT</option>
              <option value="BROKEN">BROKEN</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </label>
          <label className="grid">
            <span className="text-sm text-gray-600">Expected Date</span>
            <input
              className="border rounded px-3 py-2"
              type="date"
              value={expected ?? ''}
              onChange={(e) => setFilter('expected_date', e.target.value || undefined)}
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
        </div>

        {q.isLoading ? (
          <div>Loading…</div>
        ) : (
          <Table<PromiseToPayDTO>
            data={rows}
            getRowKey={(r) => r.id}
            empty={
              <EmptyState
                title={search ? 'No PTP match your search' : 'No PTP records'}
                action={<Link to="/collections/ptp/new"><Button>Create PTP</Button></Link>}
              />
            }
            columns={[
              { key: 'loan', header: 'Loan ID' },
              { key: 'expected_date', header: 'Expected Date' },
              { key: 'status', header: 'Status' },
              { key: 'note', header: 'Note' },
              {
                key: 'actions',
                header: 'Actions',
                render: (r) => (
                  <div className="flex items-center gap-2 text-sm">
                    <Link to={`/collections/ptp/${r.id}/edit`} className="underline">Edit</Link>
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => remove.mutate(r.id)}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                    <select
                      className="border rounded px-2 py-1"
                      defaultValue={r.status}
                      onChange={(e) => mark.mutate({ id: r.id, status: e.target.value as PTPStatus })}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="KEPT">KEPT</option>
                      <option value="BROKEN">BROKEN</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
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

export default ListPTP;
