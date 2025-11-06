import React, { useEffect, useMemo, useState } from 'react';
import type { Role } from '../types';
import { AvailablePermission, getAvailablePermissions } from '../api';

type Props = {
  initial?: Partial<Role>;
  loading?: boolean;
  onSubmit: (payload: { name: string; permissions: string[] }) => Promise<void> | void;
};

export default function RoleForm({ initial, loading, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [selected, setSelected] = useState<string[]>(initial?.permissions ?? []);
  const [allPerms, setAllPerms] = useState<AvailablePermission[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => { setName(initial?.name ?? ''); setSelected(initial?.permissions ?? []); }, [initial]);

  useEffect(() => {
    (async () => {
      try { setAllPerms(await getAvailablePermissions()); }
      catch { setAllPerms([]); }
    })();
  }, []);

  const displayPerm = (p: AvailablePermission) => typeof p === 'string' ? p : p.codename;
  const labelPerm = (p: AvailablePermission) => typeof p === 'string' ? p : `${p.app_label}.${p.codename}`;

  const filtered = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return allPerms;
    return allPerms.filter(p => labelPerm(p).toLowerCase().includes(f));
  }, [allPerms, filter]);

  const toggle = (perm: string) => {
    setSelected((prev) => prev.includes(perm) ? prev.filter(x => x !== perm) : [...prev, perm]);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, permissions: selected });
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-1">
        <label className="text-sm">Role name</label>
        <input className="border rounded px-3 py-2" value={name} onChange={e=>setName(e.target.value)} required />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Permissions</label>
          <input placeholder="Filter..." value={filter} onChange={e=>setFilter(e.target.value)} className="border rounded px-2 py-1 text-sm" />
        </div>

        <div className="max-h-64 overflow-auto border rounded p-2 bg-white">
          {filtered.map((p, idx) => {
            const code = displayPerm(p);
            const id = `perm-${idx}`;
            return (
              <label key={id} htmlFor={id} className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  id={id}
                  type="checkbox"
                  checked={selected.includes(code)}
                  onChange={() => toggle(code)}
                />
                <span className="text-sm">{labelPerm(p)}</span>
              </label>
            );
          })}
          {!filtered.length && <div className="text-sm text-gray-500">No permissions</div>}
        </div>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="px-4 py-2 rounded bg-slate-900 text-white">
          {loading ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
