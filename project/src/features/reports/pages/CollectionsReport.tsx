import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getCollectionsReport } from '../api';
import { Table } from '../../../components/ui/Table';
import { Button } from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Select';
import { Input } from '../../../components/ui/Input';
import type { Option } from '../../../components/ui/Select';

type GroupBy = 'day' | 'month' | 'branch' | 'product';

function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
function firstOfMonthISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${d.getFullYear()}-${m}-01`;
}
function prettify(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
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
function parseGroup(g: string | null): GroupBy | undefined {
  if (g === 'day' || g === 'month' || g === 'branch' || g === 'product') return g;
  return undefined;
}

const groupOptions: Option[] = [
  { value: '', label: '— None —' },
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
  { value: 'branch', label: 'Branch' },
  { value: 'product', label: 'Product' },
];

const CollectionsReport: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const start = params.get('start') || firstOfMonthISO();
  const end = params.get('end') || todayISO();
  const group = params.get('group') || '';

  const q = useQuery({
    queryKey: ['rpt-collections', { start, end, group }],
    queryFn: () => getCollectionsReport({ start, end, group: parseGroup(group) }),
  });

  const rows = toRows(q.data);
  const cols = colsFromRows(rows);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.set('start', String(fd.get('start') || ''));
    next.set('end', String(fd.get('end') || ''));
    const g = String(fd.get('group') || '');
    if (g) next.set('group', g); else next.delete('group');
    setParams(next, { replace: true });
  };

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Reports — Collections</h1>
        <div className="flex gap-2">
          <Button onClick={() => downloadJSON(`collections_${start}_${end}.json`, q.data ?? {})}>
            Download JSON
          </Button>
        </div>
      </header>

      <div className="card card-p">
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input name="start" label="Start" type="date" defaultValue={start} required />
          <Input name="end" label="End" type="date" defaultValue={end} required />
          <Select name="group" label="Group By" value={group} onChange={() => {}} options={groupOptions} />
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
export default CollectionsReport;
