import React, { useEffect, useMemo, useState } from "react";
import type { User } from "../../users/types";
import { listRoles } from "../../roles/api";
import type { Role } from "../../roles/types";
import { listTenants } from "../../tenants/api";
import type { Tenant } from "../../tenants/types";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

type SubmitPayload = {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  tenant?: string | null;
  role?: string | null;
  is_active?: boolean;
};

type Props = {
  initial?: Partial<User>;
  loading?: boolean;
  onSubmit: (payload: SubmitPayload) => Promise<void> | void;
};

export default function UserForm({ initial, loading, onSubmit }: Props) {
  const { t } = useI18n("common");
  const primary = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const [email, setEmail] = useState(initial?.email ?? "");
  const [firstName, setFirstName] = useState(initial?.first_name ?? "");
  const [lastName, setLastName] = useState(initial?.last_name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [tenant, setTenant] = useState<string | "">((initial?.tenant as string) ?? "");
  const [role, setRole] = useState<string | "">((initial?.role as string) ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);

  const [roles, setRoles] = useState<Role[]>([]);
  const [rSearch, setRSearch] = useState("");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tSearch, setTSearch] = useState("");

  // Tailwind classes for inputs (light + dark)
  const inputCls =
    "border rounded px-3 py-2 text-sm w-full " +
    "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-0 " +
    "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500";
  const miniInputCls =
    "border rounded px-2 py-1 text-sm " +
    "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-0 " +
    "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500";

  useEffect(() => {
    setEmail(initial?.email ?? "");
    setFirstName(initial?.first_name ?? "");
    setLastName(initial?.last_name ?? "");
    setPhone(initial?.phone ?? "");
    setTenant((initial?.tenant as string) ?? "");
    setRole((initial?.role as string) ?? "");
    setIsActive(initial?.is_active ?? true);
  }, [initial]);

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

  const roleName = useMemo(() => roles.find((r) => r.id === role)?.name ?? "", [roles, role]);

  function roleMatchesTenant(roleId: string, tenantId: string) {
    const rr = roles.find((r) => r.id === roleId);
    if (!rr) return true;
    return !tenantId || rr.tenant === null || rr.tenant === tenantId;
  }

  const visibleRoles = useMemo(() => {
    const nameFiltered = roles.filter((r) => r.name.toLowerCase().includes(rSearch.toLowerCase()));
    return nameFiltered.filter((r) => !tenant || r.tenant === null || r.tenant === tenant);
  }, [roles, rSearch, tenant]);

  const visibleTenants = useMemo(() => {
    if (!tSearch) return tenants;
    const term = tSearch.toLowerCase();
    return tenants.filter(
      (t) => t.name.toLowerCase().includes(term) || (t.code ?? "").toLowerCase().includes(term)
    );
  }, [tenants, tSearch]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      email,
      first_name: firstName || undefined,
      last_name: lastName || undefined,
      phone: phone || undefined,
      tenant: tenant || null,
      role: role || null,
      is_active: isActive,
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="grid gap-1 text-sm">
          <span>{t("email")}</span>
          <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm">
          <span>{t("phone")}</span>
          <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="grid gap-1 text-sm">
          <span>{t("first_name")}</span>
          <input className={inputCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          <span>{t("last_name")}</span>
          <input className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </label>
      </div>

      {/* Tenant (optional) */}
      <div className="grid gap-1 text-sm">
        <div className="flex items-center justify-between">
          <span>{t("tenant_optional")}</span>
          <input
            placeholder={t("filter_tenants")}
            value={tSearch}
            onChange={(e) => setTSearch(e.target.value)}
            className={miniInputCls}
          />
        </div>
        <select
          className={inputCls}
          value={tenant}
          onChange={(e) => {
            const next = e.target.value;
            setTenant(next);
            if (role && !roleMatchesTenant(role, next)) setRole("");
          }}
        >
          <option value="">{t("global_no_tenant")}</option>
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
          <span>{t("role")}</span>
          <input
            placeholder={t("filter_roles")}
            value={rSearch}
            onChange={(e) => setRSearch(e.target.value)}
            className={miniInputCls}
          />
        </div>
        <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">{t("none")}</option>
          {visibleRoles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        {role && <span className="text-xs text-gray-500 dark:text-gray-400">{t("selected")}: {roleName}</span>}
      </div>

      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        <span>{t("active")}</span>
      </label>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded text-white disabled:opacity-60"
          style={{ background: primary }}
        >
          {loading ? t("saving") : t("save")}
        </button>
      </div>
    </form>
  );
}
