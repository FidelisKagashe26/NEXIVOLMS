import React, { useEffect, useState } from 'react';
import type { Tenant } from '../../tenants/types';

type Props = {
  initial?: Partial<Tenant>;
  loading?: boolean;
  onSubmit: (payload: { name: string; code: string; primary_color?: string; secondary_color?: string; sender_id?: string | null }) => Promise<void> | void;
};
export default function TenantForm({ initial, loading, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [pc, setPc] = useState(initial?.primary_color ?? '');
  const [sc, setSc] = useState(initial?.secondary_color ?? '');
  const [sid, setSid] = useState(initial?.sender_id ?? '');

  useEffect(() => {
    setName(initial?.name ?? '');
    setCode(initial?.code ?? '');
    setPc(initial?.primary_color ?? '');
    setSc(initial?.secondary_color ?? '');
    setSid(initial?.sender_id ?? '');
  }, [initial]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, code, primary_color: pc || undefined, secondary_color: sc || undefined, sender_id: sid || undefined });
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-1">
        <label className="text-sm">Name</label>
        <input className="border rounded px-3 py-2" value={name} onChange={e=>setName(e.target.value)} required />
      </div>
      <div className="grid gap-1">
        <label className="text-sm">Code <span className="text-xs text-gray-500">[-a-zA-Z0-9_]</span></label>
        <input className="border rounded px-3 py-2" value={code} onChange={e=>setCode(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="grid gap-1 text-sm">
          <span>Primary color</span>
          <input className="border rounded px-3 py-2" placeholder="#0ea5e9" value={pc} onChange={e=>setPc(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Secondary color</span>
          <input className="border rounded px-3 py-2" placeholder="#64748b" value={sc} onChange={e=>setSc(e.target.value)} />
        </label>
      </div>
      <div className="grid gap-1">
        <label className="text-sm">SMS Sender ID (max 11)</label>
        <input className="border rounded px-3 py-2" value={sid ?? ''} onChange={e=>setSid(e.target.value)} maxLength={11} />
      </div>
      <button type="submit" disabled={loading} className="px-4 py-2 rounded bg-slate-900 text-white">{loading ? 'Saving…' : 'Save'}</button>
    </form>
  );
}
