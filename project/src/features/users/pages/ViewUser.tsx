import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getUser, fetchEffectivePerms } from "@/api/users";
import { getTenant } from "@/features/tenants/api";
import { getRole } from "@/features/roles/api";
import HasPermission from "@/components/guard/HasPermission";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

type MaybeSuper = { is_superuser?: boolean };

export default function ViewUser() {
  const { id = "" } = useParams<{ id: string }>();
  const { t } = useI18n("common");

  const userQ = useQuery({ queryKey: ["user", id], queryFn: () => getUser(id), enabled: !!id });
  const tenantQ = useQuery({ queryKey: ["tenant-of-user", userQ.data?.tenant], queryFn: () => getTenant(userQ.data!.tenant as string), enabled: !!userQ.data?.tenant });
  const roleQ = useQuery({ queryKey: ["role-of-user", userQ.data?.role], queryFn: () => getRole(userQ.data!.role as string), enabled: !!userQ.data?.role });
  const permsQ = useQuery({ queryKey: ["user-effective-perms", id], queryFn: () => fetchEffectivePerms(id), enabled: !!id });

  if (userQ.isLoading) return <div>{t("loading")}</div>;
  if (!userQ.data) return <div className="text-sm text-red-600">{t("user_not_found") || "User not found"}</div>;

  const u = userQ.data as typeof userQ.data & MaybeSuper;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("user") || "User"}</h1>

        <div className="flex items-center gap-2 text-sm">
          <HasPermission perm="Users | user | Can change user">
            <Link to={`/admin/users/${u.id}`} className="px-2 py-1 border rounded" style={{ borderColor: PRIMARY, color: PRIMARY }}>{t("edit")}</Link>
          </HasPermission>
          <HasPermission perm="Users | user | Can change user">
            <Link to={`/admin/users/${u.id}/tenant`} className="px-2 py-1 border rounded" style={{ borderColor: PRIMARY, color: PRIMARY }}>{t("assign_tenant") || "Assign Tenant"}</Link>
          </HasPermission>
          <HasPermission perm="Users | user | Can change user">
            <Link to={`/admin/users/${u.id}/password`} className="px-2 py-1 border rounded" style={{ borderColor: PRIMARY, color: PRIMARY }}>{t("set_password") || "Set Password"}</Link>
          </HasPermission>
        </div>
      </div>

      <div className="bg-white border rounded-xl p-4 grid sm:grid-cols-2 gap-4 text-sm">
        <Info label={t("email") || "Email"} value={u.email} />
        <Info label={t("name")} value={`${u.first_name ?? ""} ${u.last_name ?? ""}`.trim() || "—"} />
        <Info label={t("phone") || "Phone"} value={u.phone ?? "—"} />
        <Info label={t("active") || "Active"} value={u.is_active ? (t("yes") || "Yes") : (t("no") || "No")} />
        <Info label="Staff" value={u.is_staff ? (t("yes") || "Yes") : (t("no") || "No")} />
        <Info label="Superuser" value={u.is_superuser ? (t("yes") || "Yes") : (t("no") || "No")} />
        <Info label={t("role") || "Role"} value={roleQ.isLoading ? t("loading") : roleQ.data?.name ?? (u.role ? "-" : "—")} />
        <Info label={t("tenant")} value={tenantQ.isLoading ? t("loading") : tenantQ.data?.name ?? (u.tenant ? "-" : "—")} />
        <Info label={t("effective_perms") || "Effective perms"} value={permsQ.isLoading ? t("loading") : Array.isArray(permsQ.data) ? `${permsQ.data.length}` : "—"} />
        <Info label={t("created") || "Created"} value={formatDT(u.created_at)} />
        <Info label={t("updated") || "Updated"} value={formatDT(u.updated_at)} />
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
