// src/features/roles/pages/EditRole.tsx
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getRole,
  updateRole,
  getAvailablePermissions,
  type AvailablePermission,
} from "@/features/roles/api";
import { listTenants } from "@/features/tenants/api";
import type { Tenant } from "@/features/tenants/types";
import type { UsersPermissionBrief } from "@/features/roles/types";
import { useAuth } from "@/features/auth/hooks";

export default function EditRolePage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { user: me } = useAuth();

  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 2500);
  };

  const canPickTenant = Boolean(me?.is_superuser);

  const roleQ = useQuery({
    queryKey: ["role", id],
    queryFn: () => getRole(id!),
    enabled: !!id,
  });

  const permsQ = useQuery<AvailablePermission[]>({
    queryKey: ["roles", "available-perms"],
    queryFn: () => getAvailablePermissions(),
  });

  // Normalize listTenants -> Tenant[]
  const tenantsQ = useQuery<Tenant[]>({
    queryKey: ["tenants", "list-as-array"],
    queryFn: async () => {
      const r = await listTenants();
      // r.results if paginated; else assume array fallback
      return Array.isArray(r) ? (r as Tenant[]) : (r.results ?? []);
    },
    enabled: canPickTenant,
  });

  const [name, setName] = React.useState("");
  const [tenantId, setTenantId] = React.useState<string | "">("");
  const [selected, setSelected] = React.useState<number[]>([]);

  // Filter only brief objects with numeric id
  const availablePerms: UsersPermissionBrief[] = React.useMemo(
    () =>
      (permsQ.data ?? []).filter(
        (p): p is UsersPermissionBrief =>
          typeof p !== "string" && typeof (p as UsersPermissionBrief).id === "number"
      ),
    [permsQ.data]
  );

  React.useEffect(() => {
    if (!roleQ.data) return;
    setName(roleQ.data.name);
    setTenantId(roleQ.data.tenant ?? "");
    const preset = (roleQ.data.dj_permissions ?? []).map((p: UsersPermissionBrief) => p.id);
    setSelected(preset);
  }, [roleQ.data]);

  const toggle = (pid: number) => {
    setSelected((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]));
  };

  const saveMut = useMutation({
    mutationFn: async () => {
      await updateRole(id!, {
        name,
        dj_permission_ids: selected,
        ...(canPickTenant ? { tenant: tenantId || null } : {}),
      });
    },
    onSuccess: () => {
      showToast("success", "Role saved");
      nav("/admin/roles");
    },
    onError: () => showToast("error", "Failed to save role"),
  });

  const loading =
    roleQ.isLoading || permsQ.isLoading || (canPickTenant && tenantsQ.isLoading);

  if (!id) return <div className="text-sm text-red-600">Invalid role id</div>;
  if (loading) return <div>Loading…</div>;
  if (!roleQ.data) return <div className="text-sm text-red-600">Role not found</div>;

  const isGlobal = !roleQ.data.tenant;
  const readOnly = !me?.is_superuser && isGlobal;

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

      <h1 className="text-xl font-semibold">Edit Role</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm mb-1">Name</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            disabled={readOnly}
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm mb-1">Tenant</label>
          <select
            className="border rounded w-full px-3 py-2"
            value={tenantId}
            onChange={(e) => setTenantId(e.currentTarget.value)}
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
            <p className="text-xs text-gray-500 mt-1">Only superusers can change role tenant.</p>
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
                disabled={readOnly}
              />
              <span className="font-mono">
                {p.app_label}.{p.model}.{p.codename}
              </span>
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
        {!readOnly && (
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
            onClick={() => saveMut.mutate()}
            disabled={saveMut.isPending || !name}
          >
            {saveMut.isPending ? "Saving…" : "Save"}
          </button>
        )}
      </div>

      {readOnly && (
        <p className="text-xs text-gray-500">
          This is a <strong>global</strong> role. Only superusers can change global roles. Create a tenant role to copy these permissions if needed.
        </p>
      )}
    </div>
  );
}
