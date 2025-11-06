// src/features/users/pages/AssignTenant.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUser, assignUserTenant, User as APIUser } from "@/api/users";
import { listTenants, Tenant } from "@/api/tenants";
import { useAuth } from "@/features/auth/hooks";

export default function AssignTenantPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: me } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<APIUser | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantId, setTenantId] = useState<string | "">("");

  const canEdit = useMemo(() => Boolean(me?.is_superuser), [me]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const [u, ts] = await Promise.all([getUser(id), listTenants()]);
        setUser(u);
        setTenants(ts);
        setTenantId(u.tenant ?? "");
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  async function handleSave() {
    if (!id) return;
    setSaving(true);
    try {
      const updated = await assignUserTenant(id, tenantId || null);
      setUser(updated);
      alert("Tenant updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update tenant");
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-600">Invalid user id</div>;
  if (loading) return <div>Loading…</div>;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Assign Tenant</h1>
        <p className="text-sm text-gray-500">
          {user?.email} &middot; {user?.first_name} {user?.last_name}
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Tenant</label>
        <select
          className="border rounded px-3 py-2 w-full"
          disabled={!canEdit}
          value={tenantId}
          onChange={(e) => setTenantId(e.target.value)}
        >
          <option value="">— No tenant (global) —</option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {!canEdit && (
          <p className="text-xs text-gray-500">Only superusers can change a user's tenant.</p>
        )}
      </div>

      <div className="flex gap-3">
        <button className="px-4 py-2 rounded bg-gray-100" onClick={() => navigate(-1)} type="button">
          Cancel
        </button>
        <button
          className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
          onClick={handleSave}
          disabled={!canEdit || saving}
          type="button"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
