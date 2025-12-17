// src/features/roles/pages/NewRole.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createRole, getAvailablePermissions, type AvailablePermission } from "@/features/roles/api";
import { listTenants } from "@/features/tenants/api";
import type { Tenant } from "@/features/tenants/types";
import type { UsersPermissionBrief } from "@/features/roles/types";
import { useAuth } from "@/features/auth/hooks";
import { useI18n } from "@/i18n/useI18n";

/* Theme helpers */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

/* Tiny UI chip */
const Chip = ({ children }: { children: React.ReactNode }) => (
  <span
    className="text-xs px-2 py-0.5 rounded-full"
    style={{ background: `${PRIMARY}20`, color: PRIMARY }}
  >
    {children}
  </span>
);

/* Reusable input classes (dark & light ready) */
const inputCls =
  "border rounded px-3 py-2 text-sm w-full " +
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500";

export default function NewRolePage() {
  const nav = useNavigate();
  const { user: me } = useAuth();
  const { t } = useI18n("common");
  const canPickTenant = Boolean(me?.is_superuser);

  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 2200);
  };

  const [name, setName] = React.useState("");
  const [tenantId, setTenantId] = React.useState<string | "">("");
  const [selected, setSelected] = React.useState<number[]>([]);
  const [filter, setFilter] = React.useState("");

  const permsQ = useQuery<AvailablePermission[]>({
    queryKey: ["roles", "available-perms"],
    queryFn: () => getAvailablePermissions(),
  });

  const tenantsQ = useQuery<Tenant[]>({
    queryKey: ["tenants", "list-as-array"],
    queryFn: async () => {
      const r = await listTenants();
      return Array.isArray(r) ? (r as Tenant[]) : (r.results ?? []);
    },
    enabled: canPickTenant,
  });

  const availablePerms: UsersPermissionBrief[] = React.useMemo(
    () =>
      (permsQ.data ?? []).filter(
        (p): p is UsersPermissionBrief =>
          typeof p !== "string" && typeof (p as UsersPermissionBrief).id === "number"
      ),
    [permsQ.data]
  );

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

  const toggle = (id: number) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const visibleIds = filteredPerms.map((p) => p.id);
  const visibleSelected = selected.filter((id2) => visibleIds.includes(id2));
  const allVisibleChecked =
    visibleSelected.length > 0 && visibleSelected.length === visibleIds.length;

  const toggleVisible = () =>
    setSelected((prev) =>
      allVisibleChecked
        ? prev.filter((id3) => !visibleIds.includes(id3))
        : Array.from(new Set([...prev, ...visibleIds]))
    );

  const createMut = useMutation({
    mutationFn: async () => {
      const payload: { name: string; dj_permission_ids: number[]; tenant?: string | null } = {
        name,
        dj_permission_ids: selected,
      };
      if (canPickTenant) payload.tenant = tenantId || null;
      await createRole(payload);
    },
    onSuccess: () => {
      showToast("success", t("toast_role_created"));
      nav("/admin/roles");
    },
    onError: () => showToast("error", t("failed_to_create")),
  });

  const loading = permsQ.isLoading || (canPickTenant && tenantsQ.isLoading);

  return (
    <div id="new-role-page" className="min-h-screen flex justify-center">
      {/* Global + local thin scrollbar styling (uses secondary color) */}
      <style>{`
        /* Page scrollbar (global while this page is mounted) */
        html {
          scrollbar-width: thin;
          scrollbar-color: ${SECONDARY} transparent;
        }
        html::-webkit-scrollbar {
          width: 6px;
        }
        html::-webkit-scrollbar-track {
          background: transparent;
        }
        html::-webkit-scrollbar-thumb {
          background-color: ${SECONDARY};
          border-radius: 9999px;
        }

        /* Permissions panel scrollbar */
        .custom-scroll {
          scrollbar-width: thin;
          scrollbar-color: ${SECONDARY} transparent;
        }
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background-color: ${SECONDARY};
          border-radius: 9999px;
        }
      `}</style>

      {/* Centered container */}
      <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-5 relative">
        {toast && (
          <div
            className={`fixed right-4 top-4 z-50 rounded px-4 py-2 shadow text-sm ${
              toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
            }`}
            role="status"
          >
            {toast.message}
          </div>
        )}

        <header className="flex items-start justify-between gap-3 flex-wrap">
          <h1 className="text-xl font-semibold">{t("new_role")}</h1>
          <Chip>{`${selected.length} ${t("selected")}`}</Chip>
        </header>

        {loading ? (
          <div className="text-sm text-gray-500">{t("loading")}</div>
        ) : (
          <>
            {/* Form top */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm mb-1 dark:text-gray-200">{t("role_name")}</label>
                <input
                  className={inputCls}
                  value={name}
                  onChange={(e) => setName(e.currentTarget.value)}
                  placeholder={t("role_name")}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm mb-1 dark:text-gray-200">
                  {t("tenant_optional")}
                </label>
                <select
                  className={inputCls}
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  disabled={!canPickTenant}
                >
                  <option value="">{t("global_no_tenant")}</option>
                  {(tenantsQ.data ?? []).map((tnt) => (
                    <option key={tnt.id} value={tnt.id}>
                      {tnt.name}
                    </option>
                  ))}
                </select>
                {!canPickTenant && (
                  <p className="text-xs text-gray-500 mt-1">
                    {t("only_superuser_can_assign_tenant")}
                  </p>
                )}
              </div>
            </div>

            {/* Permissions */}
            <div className="rounded border dark:border-gray-700">
              <div className="p-3 border-b dark:border-gray-700 flex items-center justify-between gap-2">
                <div className="font-medium">{t("permissions")}</div>
                <div className="flex items-center gap-2">
                  <input
                    placeholder={t("permission_filter_placeholder")}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className={inputCls + " w-56"}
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

              <div className="max-h-96 overflow-auto p-3 space-y-2 text-sm custom-scroll">
                {filteredPerms.map((p) => (
                  <label key={p.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selected.includes(p.id)}
                      onChange={() => toggle(p.id)}
                      /* checkbox mark: dark/light with theme */
                      style={{ accentColor: PRIMARY }}
                    />
                    <span className="font-mono">{p.app_label}.{p.model}.{p.codename}</span>
                    <span className="text-gray-500 dark:text-gray-400">— {p.name}</span>
                  </label>
                ))}
                {!filteredPerms.length && (
                  <div className="text-gray-500 dark:text-gray-400">{t("no_permissions")}</div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <button
                className="px-4 py-2 rounded text-sm border"
                onClick={() => nav(-1)}
                style={{ borderColor: PRIMARY, color: PRIMARY }}
              >
                {t("cancel")}
              </button>
              <button
                className="px-4 py-2 rounded text-sm disabled:opacity-60"
                onClick={() => createMut.mutate()}
                disabled={createMut.isPending || !name}
                style={{ background: PRIMARY, color: "#fff", borderColor: PRIMARY }}
              >
                {createMut.isPending ? t("creating") : t("create")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
