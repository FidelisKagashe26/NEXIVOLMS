import React from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { listHolidays, deleteHoliday } from '../api';
import type { HolidayDTO } from '../types';
import { Table } from '../../../../components/ui/Table';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { Button } from '../../../../components/ui/Button';
import HasPermission from '../../../../components/guard/HasPermission';

type PaginatedHolidayList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: HolidayDTO[];
};

// products.add_holiday, products.change_holiday, products.delete_holiday, products.view_holiday

const ListHolidays: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const search = params.get('search') || '';

  const holidaysQ = useQuery<PaginatedHolidayList, Error, PaginatedHolidayList>({
    queryKey: ['holidays', { page, search }],
    queryFn: () => listHolidays({ page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteHoliday(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['holidays'] });
      const current = qc.getQueryData<PaginatedHolidayList>(['holidays', { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: HolidayDTO[] = holidaysQ.data?.results ?? [];

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get('q') || '');
    const next = new URLSearchParams(params);
    if (term) next.set('search', term); else next.delete('search');
    next.set('page', '1');
    setParams(next, { replace: true });
  };

  const go = (p: number) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Holidays</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="products.add_holiday">
            <Link to="/products/holidays/new"><Button>New Holiday</Button></Link>
          </HasPermission>
        </div>
      </div>

      {holidaysQ.isLoading ? <div>Loading…</div> : (
        <Table<HolidayDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title={search ? 'No holidays match your search' : 'No holidays'} action={
            <HasPermission perm="products.add_holiday">
              <Link to="/products/holidays/new"><Button>Create holiday</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'date', header: 'Date', render: (r)=> r.date },
            { key: 'name', header: 'Name' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2 text-sm">
                  <HasPermission perm="products.change_holiday">
                    <Link to={`/products/holidays/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="products.delete_holiday">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={()=>{ if (confirm('Delete holiday?')) remove.mutate(r.id) }}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                  </HasPermission>
                </div>
              )
            }
          ]}
        />
      )}

      {!!holidaysQ.data && (holidaysQ.data.next || holidaysQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" disabled={!holidaysQ.data.previous || page <= 1} onClick={()=>go(page-1)}>Prev</Button>
          <span className="text-sm">Page {page}</span>
          <Button variant="secondary" disabled={!holidaysQ.data.next} onClick={()=>go(page+1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
export default ListHolidays;
