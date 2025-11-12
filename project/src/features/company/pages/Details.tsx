// src/features/company/pages/Details.tsx
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getTenant, getMyTenant } from "../../tenants/api";
import { getActiveTenantId } from "../../tenants/session";
import type { TenantDTO } from "../../tenants/types";

export default function CompanyDetails() {
  const activeId = getActiveTenantId();
  const q = useQuery<TenantDTO>({
    queryKey: ["company-details", activeId ?? "me"],
    queryFn: () => (activeId ? getTenant(activeId) : getMyTenant()),
  });

  if (q.isPending) return <div>Loading…</div>;
  if (q.error || !q.data) return <div className="text-red-600 text-sm">Failed to load.</div>;

  const t = q.data;
  return (
    <div className="card card-p space-y-3">
      <h1 className="text-lg font-semibold">Company Details</h1>
      <div className="grid sm:grid-cols-2 gap-3 text-sm">
        <div><span className="text-gray-500">Name:</span> {t.name}</div>
        <div><span className="text-gray-500">Code:</span> {t.code}</div>
        <div><span className="text-gray-500">Sender ID:</span> {t.sender_id || "—"}</div>
        <div><span className="text-gray-500">Primary:</span> {t.primary_color || "—"}</div>
        <div><span className="text-gray-500">Secondary:</span> {t.secondary_color || "—"}</div>
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Logo:</span>
          {t.logo_url || t.logo ? <img src={t.logo_url || t.logo!} alt="logo" className="h-8" /> : "—"}
        </div>
      </div>
    </div>
  );
}
