import React from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { listLoans, deleteLoan } from '../api';
import type { LoanDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';
import HasPermission from '../../../components/guard/HasPermission';

type PaginatedLoanList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: LoanDTO[];
};

const ListLoans: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const search = params.get('search') || '';

  const loansQ = useQuery<PaginatedLoanList, Error, PaginatedLoanList>({
    queryKey: ['loans', { page, search }],
    queryFn: () => listLoans({ page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteLoan(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['loans'] });
      const current = qc.getQueryData<PaginatedLoanList>(['loans', { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: LoanDTO[] = loansQ.data?.results ?? [];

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
        <h1 className="text-xl font-semibold">Loans</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="Loans | loan | Can add loan">
            <Link to="/loans/new"><Button>New Loan</Button></Link>
          </HasPermission>
        </div>
      </div>

      {loansQ.isLoading ? <div>Loading…</div> : (
        <Table<LoanDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title={search ? 'No loans match your search' : 'No loans'} action={
            <HasPermission perm="Loans | loan | Can add loan">
              <Link to="/loans/new"><Button>Create loan</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'product', header: 'Product' },
            { key: 'client', header: 'Client' },
            { key: 'group', header: 'Group' },
            { key: 'principal', header: 'Principal' },
            { key: 'term', header: 'Term' },
            { key: 'start_date', header: 'Start' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-3 text-sm">
                  <HasPermission perm="Loans | loan | Can view loan">
                    <Link to={`/loans/${r.id}`} className="underline">View</Link>
                  </HasPermission>
                  <HasPermission perm="Loans | loan | Can change loan">
                    <Link to={`/loans/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="Loans | loan | Can delete loan">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={()=>{ if (confirm('Delete loan?')) remove.mutate(r.id); }}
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

      {!!loansQ.data && (loansQ.data.next || loansQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" disabled={!loansQ.data.previous || page <= 1} onClick={()=>go(page-1)}>Prev</Button>
          <span className="text-sm">Page {page}</span>
          <Button variant="secondary" disabled={!loansQ.data.next} onClick={()=>go(page+1)}>Next</Button>
        </div>
      )}
    </div>
  );
};
export default ListLoans;
