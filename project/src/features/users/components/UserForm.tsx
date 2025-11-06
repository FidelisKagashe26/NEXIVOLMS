import React, { useEffect, useMemo, useState } from "react";
import type { User } from "../../users/types";
import { listRoles } from "../../roles/api";
import type { Role } from "../../roles/types";
import { listTenants } from "../../tenants/api";
import type { Tenant } from "../../tenants/types";

type SubmitPayload = {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  tenant?: string | null; // <- mpya (hiari)
  role?: string | null;
  is_active?: boolean;
};

type Props = {
  initial?: Partial<User>;
  loading?: boolean;
  onSubmit: (payload: SubmitPayload) => Promise<void> | void;
};

export default function UserForm({ initial, loading, onSubmit }: Props) {
  const [email, setEmail] = useState(initial?.email ?? "");
  const [firstName, setFirstName] = useState(initial?.first_name ?? "");
  const [lastName, setLastName] = useState(initial?.last_name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [tenant, setTenant] = useState<string | "">((initial?.tenant as string) ?? "");
  const [role, setRole] = useState<string | "">((initial?.role as string) ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);

  // Data
  const [roles, setRoles] = useState<Role[]>([]);
  const [rSearch, setRSearch] = useState("");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tSearch, setTSearch] = useState("");

  // sync initial
  useEffect(() => {
    setEmail(initial?.email ?? "");
    setFirstName(initial?.first_name ?? "");
    setLastName(initial?.last_name ?? "");
    setPhone(initial?.phone ?? "");
    setTenant((initial?.tenant as string) ?? "");
    setRole((initial?.role as string) ?? "");
    setIsActive(initial?.is_active ?? true);
  }, [initial]);

  // fetch roles
  useEffect(() => {
    (async () => {
      try {
        const res = await listRoles({ limit: 100, search: rSearch });
        setRoles(res.results);
      } catch {
        setRoles([]);
      }
    })();
  }, [rSearch]);

  // fetch tenants
  useEffect(() => {
    (async () => {
      try {
        const res = await listTenants({ limit: 100, search: tSearch });
        setTenants(res.results);
      } catch {
        setTenants([]);
      }
    })();
  }, [tSearch]);

  // helpers
  const roleName = useMemo(() => roles.find((r) => r.id === role)?.name ?? "", [roles, role]);

  function roleMatchesTenant(roleId: string, tenantId: string) {
    const rr = roles.find((r) => r.id === roleId);
    if (!rr) return true; // unknown => usizuie
    // Role inaruhusiwa kama ni global (tenant=null) AU tenant yake inaendana na iliyochaguliwa
    return !tenantId || rr.tenant === null || rr.tenant === tenantId;
  }

  const visibleRoles = useMemo(() => {
    const nameFiltered = roles.filter((r) =>
      r.name.toLowerCase().includes(rSearch.toLowerCase())
    );
    return nameFiltered.filter((r) => !tenant || r.tenant === null || r.tenant === tenant);
  }, [roles, rSearch, tenant]);

  const visibleTenants = useMemo(() => {
    if (!tSearch) return tenants;
    const term = tSearch.toLowerCase();
    return tenants.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        (t.code ?? "").toLowerCase().includes(term)
    );
  }, [tenants, tSearch]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      email,
      first_name: firstName || undefined,
      last_name: lastName || undefined,
      phone: phone || undefined,
      tenant: tenant || null, // <- muhimu
      role: role || null,
      is_active: isActive,
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="grid gap-1 text-sm">
          <span>Email</span>
          <input
            className="border rounded px-3 py-2"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Phone</span>
          <input
            className="border rounded px-3 py-2"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="grid gap-1 text-sm">
          <span>First name</span>
          <input
            className="border rounded px-3 py-2"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Last name</span>
          <input
            className="border rounded px-3 py-2"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </label>
      </div>

      {/* Tenant (hiari) */}
      <div className="grid gap-1 text-sm">
        <div className="flex items-center justify-between">
          <span>Tenant (optional)</span>
          <input
            placeholder="Filter tenants…"
            value={tSearch}
            onChange={(e) => setTSearch(e.target.value)}
            className="border rounded px-2 py-1 text-sm"
          />
        </div>
        <select
          className="border rounded px-3 py-2"
          value={tenant}
          onChange={(e) => {
            const next = e.target.value;
            setTenant(next);
            // kama role ya sasa haiendani na tenant mpya, iondoe
            if (role && !roleMatchesTenant(role, next)) setRole("");
          }}
        >
          <option value="">— No tenant (global) —</option>
          {visibleTenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Role */}
      <div className="grid gap-1 text-sm">
        <div className="flex items-center justify-between">
          <span>Role</span>
          <input
            placeholder="Filter roles…"
            value={rSearch}
            onChange={(e) => setRSearch(e.target.value)}
            className="border rounded px-2 py-1 text-sm"
          />
        </div>
        <select
          className="border rounded px-3 py-2"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">— No role —</option>
          {visibleRoles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        {role && <span className="text-xs text-gray-500">Selected: {roleName}</span>}
      </div>

      <label className="inline-flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        <span>Active</span>
      </label>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-slate-900 text-white"
        >
          {loading ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
