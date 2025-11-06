// src/features/users/pages/ViewUser.tsx
import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getUser, fetchEffectivePerms } from "@/api/users";
import { getTenant } from "@/features/tenants/api";
import { getRole } from "@/features/roles/api";
// Default export; expects prop { perm: string }
import HasPermission from "@/components/guard/HasPermission";

type MaybeSuper = { is_superuser?: boolean };

export default function ViewUser() {
  const { id = "" } = useParams<{ id: string }>();

  const userQ = useQuery({
    queryKey: ["user", id],
    queryFn: () => getUser(id),
    enabled: !!id,
  });

  const tenantQ = useQuery({
    queryKey: ["tenant-of-user", userQ.data?.tenant],
    queryFn: () => getTenant(userQ.data!.tenant as string),
    enabled: !!userQ.data?.tenant,
  });

  const roleQ = useQuery({
    queryKey: ["role-of-user", userQ.data?.role],
    queryFn: () => getRole(userQ.data!.role as string),
    enabled: !!userQ.data?.role,
  });

  const permsQ = useQuery({
    queryKey: ["user-effective-perms", id],
    queryFn: () => fetchEffectivePerms(id),
    enabled: !!id,
  });

  if (userQ.isLoading) return <div>Loading…</div>;
  if (!userQ.data) return <div className="text-sm text-red-600">User not found</div>;

  const u = userQ.data as typeof userQ.data & MaybeSuper;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">User</h1>

        <div className="flex items-center gap-4">
          <HasPermission perm="Users | user | Can change user">
            <Link to={`/admin/users/${u.id}`} className="underline">
              Edit
            </Link>
          </HasPermission>
          <HasPermission perm="Users | user | Can change user">
            <Link to={`/admin/users/${u.id}/tenant`} className="underline">
              Assign Tenant
            </Link>
          </HasPermission>
          <HasPermission perm="Users | user | Can change user">
            <Link to={`/admin/users/${u.id}/password`} className="underline">
              Set Password
            </Link>
          </HasPermission>
        </div>
      </div>

      {/* Main card */}
      <div className="bg-white border rounded-xl p-4 grid sm:grid-cols-2 gap-4 text-sm">
        <Info label="Email" value={u.email} />
        <Info label="Name" value={`${u.first_name ?? ""} ${u.last_name ?? ""}`.trim() || "—"} />
        <Info label="Phone" value={u.phone ?? "—"} />
        <Info label="Active" value={u.is_active ? "Yes" : "No"} />
        <Info label="Staff" value={u.is_staff ? "Yes" : "No"} />
        <Info label="Superuser" value={u.is_superuser ? "Yes" : "No"} />
        <Info
          label="Role"
          value={roleQ.isLoading ? "Loading…" : roleQ.data?.name ?? (u.role ? u.role : "—")}
        />
        <Info
          label="Tenant"
          value={tenantQ.isLoading ? "Loading…" : tenantQ.data?.name ?? (u.tenant ? u.tenant : "—")}
        />
        <Info
          label="Effective perms"
          value={
            permsQ.isLoading
              ? "Loading…"
              : Array.isArray(permsQ.data)
              ? `${permsQ.data.length} permission(s)`
              : "—"
          }
        />
        <Info label="Created" value={formatDT(u.created_at)} />
        <Info label="Updated" value={formatDT(u.updated_at)} />
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-gray-500">{label}</div>
      <div>{value}</div>
    </div>
  );
}

function formatDT(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}
