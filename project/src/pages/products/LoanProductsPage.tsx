import React, { useEffect, useMemo, useState } from 'react';
import { api, qs } from '../../api/http';
import type { PaginatedLoanProductList, LoanProduct } from '../../types/product';
import SearchInput from '../../components/common/SearchInput';
import Pagination from '../../components/common/Pagination';
import ConfirmButton from '../../components/common/ConfirmButton';
import { fmtApy, fmtDateTime } from '../../utils/format';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

const LIMIT = 10;

export default function LoanProductsPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState<PaginatedLoanProductList | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const page = Math.max(1, Number(params.get('page') || '1'));
  const search = params.get('search') || '';

  const fetchList = async () => {
    setLoading(true); setErr(null);
    try {
      const out = await api<PaginatedLoanProductList>(
        `/api/v1/products/loan-products/${qs({ page, limit: LIMIT, search })}`
      );
      setData(out);
    } catch (e: any) {
      setErr(e?.message || 'Failed to load');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchList(); /* eslint-disable-next-line */ }, [page, search]);

  const onDelete = async (row: LoanProduct) => {
    try {
      await api<void>(`/api/v1/products/loan-products/${row.id}/`, { method: 'DELETE' });
      fetchList();
    } catch (e: any) {
      alert(e?.message || 'Delete failed');
    }
  };

  const rows = useMemo(() => data?.results || [], [data]);

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ marginBottom: 12 }}>Loan Products</h1>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <SearchInput
          value={search}
          onChange={(v) => {
            params.set('page', '1');
            if (v) params.set('search', v); else params.delete('search');
            setParams(params, { replace: true });
          }}
          placeholder="Search by name or code"
        />
        <button onClick={() => navigate('/products/loan-products/new')}>+ New Product</button>
      </div>

      {loading && <p>Loading...</p>}
      {err && <p style={{ color: 'crimson' }}>{err}</p>}

      {!loading && rows.length === 0 && <p>No products found.</p>}

      {!loading && rows.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table cellPadding={8} style={{ borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #ddd' }}>
                <th align="left">Name</th>
                <th align="left">Code</th>
                <th align="left">Method</th>
                <th align="left">APY</th>
                <th align="left">Period</th>
                <th align="left">Term</th>
                <th align="left">Updated</th>
                <th align="left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td>{r.name}</td>
                  <td>{r.code}</td>
                  <td>{r.interest_method}</td>
                  <td>{fmtApy(r.interest_rate_apy)}</td>
                  <td>{r.period_unit}</td>
                  <td>{(r.min_term ?? '-')}/{(r.max_term ?? '-')}</td>
                  <td>{fmtDateTime(r.updated_at)}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/products/loan-products/${r.id}/edit`}>Edit</Link>
                    <ConfirmButton confirmText={`Delete "${r.name}"?`} onClick={() => onDelete(r)}>
                      Delete
                    </ConfirmButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <Pagination
          page={page}
          limit={LIMIT}
          total={data?.count || 0}
          onChange={(p) => {
            params.set('page', String(p));
            setParams(params, { replace: true });
          }}
        />
      </div>
    </div>
  );
}
