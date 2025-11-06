// src/features/products/loanProducts/pages/ListLoanProducts.tsx
import React from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { listLoanProducts, deleteLoanProduct } from '../api';
import type { ListParams } from '../api';
import type { LoanProductDTO } from '../types';
import type { InterestMethod, PeriodUnit } from '../../../../types/enums';
import { Table } from '../../../../components/ui/Table';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { Button } from '../../../../components/ui/Button';
import HasPermission from '../../../../components/guard/HasPermission';

type PaginatedLoanProductList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: LoanProductDTO[];
};

const ListLoanProducts: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();

  const page = Number(params.get('page') || 1);
  const search = params.get('search') || '';

  // Narrow from URL strings to our enum types (or null/undefined)
  const interest_methodRaw = params.get('interest_method') as InterestMethod | null;
  const period_unitRaw = params.get('period_unit') as PeriodUnit | null;

  // Build strongly-typed query params for the API
  const listParams: ListParams = {
    page,
    search,
    ...(interest_methodRaw ? { interest_method: interest_methodRaw } : {}),
    ...(period_unitRaw ? { period_unit: period_unitRaw } : {}),
  };

  const productsQ = useQuery<PaginatedLoanProductList, Error, PaginatedLoanProductList>({
    queryKey: ['loan-products', listParams],
    queryFn: () => listLoanProducts(listParams),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteLoanProduct(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['loan-products'] });
      // If we deleted the last row on the page, navigate back one page
      const current = qc.getQueryData<PaginatedLoanProductList>([
        'loan-products',
        listParams,
      ]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: LoanProductDTO[] = productsQ.data?.results ?? [];

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get('q') || '');
    const next = new URLSearchParams(params);
    if (term) next.set('search', term);
    else next.delete('search');
    next.set('page', '1');
    setParams(next, { replace: true });
  };

  const setFilter = (key: 'period_unit' | 'interest_method', val: string) => {
    const next = new URLSearchParams(params);
    if (val) next.set(key, val);
    else next.delete(key);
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
        <h1 className="text-xl font-semibold">Loan Products</h1>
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
          <HasPermission perm="Products | loan product | Can add loan product">
            <Link to="/products/loan-products/new">
              <Button>New Product</Button>
            </Link>
          </HasPermission>
        </div>
      </div>

      <div className="flex gap-2">
        <select
          className="border rounded px-2 py-1 text-sm"
          value={interest_methodRaw ?? ''}
          onChange={(e) => setFilter('interest_method', e.target.value)}
        >
          <option value="">Interest Method: All</option>
          <option value="FLAT">Flat</option>
          <option value="REDUCING">Reducing</option>
        </select>
        <select
          className="border rounded px-2 py-1 text-sm"
          value={period_unitRaw ?? ''}
          onChange={(e) => setFilter('period_unit', e.target.value)}
        >
          <option value="">Period Unit: All</option>
          <option value="WEEK">Week</option>
          <option value="MONTH">Month</option>
        </select>
      </div>

      {productsQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<LoanProductDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? 'No products match your search' : 'No loan products'}
              action={
                <HasPermission perm="Products | loan product | Can add loan product">
                  <Link to="/products/loan-products/new">
                    <Button>Create product</Button>
                  </Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'code', header: 'Code' },
            { key: 'interest_rate_apy', header: 'APY' },
            { key: 'interest_method', header: 'Method' },
            { key: 'period_unit', header: 'Period' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-3 text-sm">
                  <Link to={`/products/loan-products/${r.id}`} className="underline">
                    View
                  </Link>
                  <HasPermission perm="Products | loan product | Can change loan product">
                    <Link to={`/products/loan-products/${r.id}/edit`} className="underline">
                      Edit
                    </Link>
                  </HasPermission>
                  <HasPermission perm="Products | loan product | Can delete loan product">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => {
                        if (confirm('Delete loan product?')) remove.mutate(r.id);
                      }}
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

      {!!productsQ.data && (productsQ.data.next || productsQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!productsQ.data.previous || page <= 1}
            onClick={() => go(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!productsQ.data.next}
            onClick={() => go(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListLoanProducts;
