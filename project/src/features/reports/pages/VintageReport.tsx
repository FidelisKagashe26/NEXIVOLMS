import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getVintageReport } from '../api';
import { Table } from '../../../components/ui/Table';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

function monthISO(date = new Date()): string { const m=String(date.getMonth()+1).padStart(2,'0'); return `${date.getFullYear()}-${m}`; }
function todayISO(): string { const d=new Date(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0'); return `${d.getFullYear()}-${m}-${day}`; }
function prettify(key: string): string { return key.replace(/_/g,' ').replace(/\b\w/g,(c)=>c.toUpperCase()); }
function toRows(data: unknown): Record<string, unknown>[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (typeof data === 'object') {
    const maybe = data as Record<string, unknown>;
    if (Array.isArray(maybe.results)) return maybe.results as Record<string, unknown>[];
    return Object.entries(maybe).map(([k, v]) => ({ key: k, value: v }));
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
    (r.key as string) ??
    (r.code as string) ??
    (r.date as string) ??
    (r['as_of'] as string) ??
    JSON.stringify(r)
  );
}

const VintageReport: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const as_of = params.get('as_of') || todayISO();
  const from = params.get('from') || monthISO();
  const to = params.get('to') || monthISO();

  const q = useQuery({
    queryKey: ['rpt-vintage', { as_of, from, to }],
    queryFn: () => getVintageReport({ as_of, from, to }),
  });

  const rows = toRows(q.data);
  const cols = colsFromRows(rows);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.set('as_of', String(fd.get('as_of') || ''));
    next.set('from', String(fd.get('from') || ''));
    next.set('to', String(fd.get('to') || ''));
    setParams(next, { replace: true });
  };

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Reports — Vintage</h1>
        <Button onClick={() => downloadJSON(`vintage_${as_of}_${from}_${to}.json`, q.data ?? {})}>
          Download JSON
        </Button>
      </header>

      <div className="card card-p">
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input name="as_of" label="As of (date)" type="date" defaultValue={as_of} required />
          <Input name="from" label="From (YYYY-MM)" type="month" defaultValue={from} required />
          <Input name="to" label="To (YYYY-MM)" type="month" defaultValue={to} required />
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
        <div className="text-sm text-gray-600">No data for the selected filters.</div>
      )}
    </section>
  );
};
export default VintageReport;
