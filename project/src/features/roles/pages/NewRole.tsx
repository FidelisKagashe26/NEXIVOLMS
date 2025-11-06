// src/features/roles/pages/NewRole.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  createRole,
  getAvailablePermissions,
  type AvailablePermission,
} from "@/features/roles/api";
import { listTenants } from "@/features/tenants/api";
import type { Tenant } from "@/features/tenants/types";
import type { UsersPermissionBrief } from "@/features/roles/types";
import { useAuth } from "@/features/auth/hooks";

export default function NewRolePage() {
  const nav = useNavigate();
  const { user: me } = useAuth();
  const canPickTenant = Boolean(me?.is_superuser);

  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 2500);
  };

  const [name, setName] = React.useState("");
  const [tenantId, setTenantId] = React.useState<string | "">("");
  const [selected, setSelected] = React.useState<number[]>([]);

  const permsQ = useQuery<AvailablePermission[]>({
    queryKey: ["roles", "available-perms"],
    queryFn: () => getAvailablePermissions(),
  });

  // Normalize listTenants -> Tenant[]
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

  const toggle = (id: number) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const createMut = useMutation({
    mutationFn: async () => {
      const payload: { name: string; dj_permission_ids: number[]; tenant?: string | null } = {
        name,
        dj_permission_ids: selected,
      };
      if (canPickTenant) payload.tenant = tenantId || null; // non-superuser: backend ita-force tenant
      await createRole(payload);
    },
    onSuccess: () => {
      showToast("success", "Role created");
      nav("/admin/roles");
    },
    onError: () => showToast("error", "Failed to create role"),
  });

  const loading = permsQ.isLoading || (canPickTenant && tenantsQ.isLoading);

  return (
    <div className="max-w-3xl space-y-5 relative">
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

      <h1 className="text-xl font-semibold">New Role</h1>

      {loading ? (
        <div>Loading…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm mb-1">Name</label>
              <input
                className="border rounded w-full px-3 py-2"
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm mb-1">Tenant (optional)</label>
              <select
                className="border rounded w-full px-3 py-2"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                disabled={!canPickTenant}
              >
                <option value="">Global (no tenant)</option>
                {(tenantsQ.data ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              {!canPickTenant && (
                <p className="text-xs text-gray-500 mt-1">
                  Only superusers can assign tenant for a role.
                </p>
              )}
            </div>
          </div>

          <div className="border rounded">
            <div className="p-3 border-b font-medium">Django Permissions</div>
            <div className="max-h-80 overflow-auto p-3 space-y-2 text-sm">
              {availablePerms.map((p) => (
                <label key={p.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(p.id)}
                    onChange={() => toggle(p.id)}
                  />
                  <span className="font-mono">{p.app_label}.{p.model}.{p.codename}</span>
                  <span className="text-gray-500">— {p.name}</span>
                </label>
              ))}
              {!availablePerms.length && <div className="text-gray-500">No permissions</div>}
            </div>
          </div>

          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-100 rounded" onClick={() => nav(-1)}>
              Cancel
            </button>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
              onClick={() => createMut.mutate()}
              disabled={createMut.isPending || !name}
            >
              {createMut.isPending ? "Creating…" : "Create"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
