import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getRole, updateRole, getAvailablePermissions, type AvailablePermission,
} from "@/features/roles/api";
import { listTenants } from "@/features/tenants/api";
import type { Tenant } from "@/features/tenants/types";
import type { UsersPermissionBrief } from "@/features/roles/types";
import { useAuth } from "@/features/auth/hooks";
import { useI18n } from "@/i18n/useI18n";

/* primary color helper */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

/* tiny icons */
const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${PRIMARY}20`, color: PRIMARY }}>
    {children}
  </span>
);

export default function EditRolePage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { user: me } = useAuth();
  const { t } = useI18n("common");

  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 2200);
  };

  const canPickTenant = Boolean(me?.is_superuser);

  const roleQ = useQuery({ queryKey: ["role", id], queryFn: () => getRole(id!), enabled: !!id });
  const permsQ = useQuery<AvailablePermission[]>({ queryKey: ["roles", "available-perms"], queryFn: () => getAvailablePermissions() });
  const tenantsQ = useQuery<Tenant[]>({
    queryKey: ["tenants", "list-as-array"],
    queryFn: async () => {
      const r = await listTenants();
      return Array.isArray(r) ? (r as Tenant[]) : (r.results ?? []);
    },
    enabled: canPickTenant,
  });

  const [name, setName] = React.useState("");
  const [tenantId, setTenantId] = React.useState<string | "">("");
  const [selected, setSelected] = React.useState<number[]>([]);
  const [filter, setFilter] = React.useState("");

  const availablePerms: UsersPermissionBrief[] = React.useMemo(
    () =>
      (permsQ.data ?? []).filter(
        (p): p is UsersPermissionBrief => typeof p !== "string" && typeof (p as UsersPermissionBrief).id === "number"
      ),
    [permsQ.data]
  );

  // ⬇️ HOOKS before any early return (fixes react-hooks/rules-of-hooks)
  const filteredPerms = React.useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return availablePerms;
    return availablePerms.filter(
      (p) =>
        p.name.toLowerCase().includes(f) ||
        p.codename.toLowerCase().includes(f) ||
        p.app_label.toLowerCase().includes(f) ||
        p.model.toLowerCase().includes(f)
    );
  }, [filter, availablePerms]);

  React.useEffect(() => {
    if (!roleQ.data) return;
    setName(roleQ.data.name);
    setTenantId(roleQ.data.tenant ?? "");
    const preset = (roleQ.data.dj_permissions ?? []).map((p: UsersPermissionBrief) => p.id);
    setSelected(preset);
  }, [roleQ.data]);

  const toggle = (pid: number) =>
    setSelected((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]));

  const saveMut = useMutation({
    mutationFn: async () => {
      await updateRole(id!, {
        name,
        dj_permission_ids: selected,
        ...(canPickTenant ? { tenant: tenantId || null } : {}),
      });
    },
    onSuccess: () => { showToast("success", t("toast_role_saved")); nav("/admin/roles"); },
    onError: () => showToast("error", t("failed_to_save")),
  });

  const loading = roleQ.isLoading || permsQ.isLoading || (canPickTenant && tenantsQ.isLoading);
  if (!id) return <div className="text-sm text-red-600">{t("invalid_role_id")}</div>;
  if (loading) return <div className="text-sm text-gray-500">{t("loading")}</div>;
  if (!roleQ.data) return <div className="text-sm text-red-600">{t("role_not_found")}</div>;

  const isGlobal = !roleQ.data.tenant;
  const readOnly = !me?.is_superuser && isGlobal;

  const visibleIds = filteredPerms.map((p) => p.id);
  const visibleSelected = selected.filter((id2) => visibleIds.includes(id2));
  const allVisibleChecked = visibleSelected.length > 0 && visibleSelected.length === visibleIds.length;
  const toggleVisible = () =>
    setSelected((prev) =>
      allVisibleChecked ? prev.filter((id3) => !visibleIds.includes(id3)) : Array.from(new Set([...prev, ...visibleIds]))
    );

  return (
    <div className="max-w-4xl space-y-5 relative">
      {toast && (
        <div className={`fixed right-4 top-4 z-50 rounded px-4 py-2 shadow text-sm ${toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`} role="status">
          {toast.message}
        </div>
      )}

      <header className="flex items-start justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-semibold">{t("edit_role")}</h1>
        <div className="flex items-center gap-2">
          <Chip>{isGlobal ? t("global_scope") : t("tenant_scope")}</Chip>
          <Chip>{`${selected.length} ${t("selected")}`}</Chip>
        </div>
      </header>

      {/* Form */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm mb-1">{t("role_name")}</label>
          <input
            className="border rounded w-full px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            disabled={readOnly}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm mb-1">{t("tenant")}</label>
          <select
            className="border rounded w-full px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            disabled={!canPickTenant}
          >
            <option value="">{t("global_no_tenant")}</option>
            {(tenantsQ.data ?? []).map((tnt) => (
              <option key={tnt.id} value={tnt.id}>{tnt.name}</option>
            ))}
          </select>
          {!canPickTenant && (
            <p className="text-xs text-gray-500 mt-1">{t("only_superuser_can_change_role_tenant")}</p>
          )}
        </div>
      </div>

      {/* Permissions */}
      <div className="rounded border">
        <div className="p-3 border-b flex items-center justify-between gap-2">
          <div className="font-medium">{t("permissions")}</div>
          <div className="flex items-center gap-2">
            <input
              placeholder={t("permission_filter_placeholder")}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border rounded px-2 py-1 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
            />
            <button
              type="button"
              onClick={toggleVisible}
              className="px-2 py-1 text-xs rounded border"
              style={{
                borderColor: PRIMARY,
                color: allVisibleChecked ? "#fff" : PRIMARY,
                background: allVisibleChecked ? PRIMARY : "transparent",
              }}
            >
              {allVisibleChecked ? t("clear_visible") : t("select_visible")}
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-auto p-3 space-y-2 text-sm">
          {filteredPerms.map((p) => (
            <label key={p.id} className="flex items-center gap-2">
              <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} disabled={readOnly} />
              <span className="font-mono">{p.app_label}.{p.model}.{p.codename}</span>
              <span className="text-gray-500">— {p.name}</span>
            </label>
          ))}
          {!filteredPerms.length && <div className="text-gray-500">{t("no_permissions")}</div>}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          className="px-4 py-2 rounded text-sm border"
          onClick={() => nav(-1)}
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("cancel")}
        </button>
        {!readOnly && (
          <button
            className="px-4 py-2 rounded text-sm disabled:opacity-60"
            onClick={() => saveMut.mutate()}
            disabled={saveMut.isPending || !name}
            style={{ background: PRIMARY, color: "#fff", borderColor: PRIMARY }}
          >
            {saveMut.isPending ? t("saving") : t("save")}
          </button>
        )}
      </div>

      {readOnly && <p className="text-xs text-gray-500">{t("global_role_notice")}</p>}
    </div>
  );
}
