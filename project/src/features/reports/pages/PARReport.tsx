import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getPARReport } from '../api';
import { Table } from '../../../components/ui/Table';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

function todayISO(): string { const d=new Date(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0'); return `${d.getFullYear()}-${m}-${day}`; }
function prettify(key: string): string { return key.replace(/_/g,' ').replace(/\b\w/g,(c)=>c.toUpperCase()); }
function toRows(data: unknown): Record<string, unknown>[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (typeof data === 'object') {
    const maybe = data as Record<string, unknown>;
    if (Array.isArray(maybe.results)) return maybe.results as Record<string, unknown>[];
    return Object.entries(maybe).map(([k, v]) => ({ metric: k, value: v }));
  }
  return [{ value: data }];
}
function colsFromRows(rows: Record<string, unknown>[]) {
  const keys = new Set<string>();
  rows.forEach((r) => Object.keys(r).forEach((k) => keys.add(k)));
  return Array.from(keys);
}
function downloadJSON(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
function rowKey(r: Record<string, unknown>): string {
  return String(
    (r.id as string) ??
    (r.metric as string) ??
    (r.key as string) ??
    (r['as_of'] as string) ??
    JSON.stringify(r)
  );
}

const PARReport: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const as_of = params.get('as_of') || todayISO();

  const q = useQuery({
    queryKey: ['rpt-par', { as_of }],
    queryFn: () => getPARReport({ as_of }),
  });

  const rows = toRows(q.data);
  const cols = colsFromRows(rows);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.set('as_of', String(fd.get('as_of') || ''));
    setParams(next, { replace: true });
  };

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Reports — Portfolio At Risk (PAR)</h1>
        <Button onClick={() => downloadJSON(`par_${as_of}.json`, q.data ?? {})}>Download JSON</Button>
      </header>

      <div className="card card-p">
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input name="as_of" label="As of" type="date" defaultValue={as_of} required />
          <div className="flex items-end">
            <Button type="submit">Run</Button>
          </div>
        </form>
      </div>

      {q.isLoading ? (
        <div>Loading…</div>
      ) : rows.length ? (
        <div className="bg-white rounded-xl shadow p-4">
          <Table<Record<string, unknown>>
            data={rows}
            getRowKey={rowKey}
            columns={cols.map((k) => ({ key: k, header: prettify(k) }))}
          />
        </div>
      ) : (
        <div className="text-sm text-gray-600">No data for the selected date.</div>
      )}
    </section>
  );
};
export default PARReport;
