import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUser, assignUserTenant, User as APIUser } from "@/api/users";
import { listTenants, Tenant } from "@/api/tenants";
import { useAuth } from "@/features/auth/hooks";
import { useI18n } from "@/i18n/useI18n";

/* CSS var helper */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

type TenantsList = Tenant[] | { results?: Tenant[] };

export default function AssignTenantPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const { t } = useI18n("common");

  const PRIMARY = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<APIUser | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantId, setTenantId] = useState<string | "">("");

  const canEdit = useMemo(() => Boolean(me?.is_superuser), [me]);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    (async () => {
      try {
        // ✅ epuka TS2769: anzisha promises kisha subiri kila moja
        const pUser = getUser(id);
        const pTenants = listTenants();

        const u = await pUser;
        const tsRaw = (await pTenants) as TenantsList;

        setUser(u);

        // Narrowing salama kwa aina mbili zinazowezekana
        const list = Array.isArray(tsRaw)
          ? tsRaw
          : ("results" in tsRaw && Array.isArray(tsRaw.results) ? tsRaw.results : []);

        setTenants(list);
        setTenantId(u.tenant ?? "");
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
      alert(t("saved") || "Saved");
    } catch {
      alert(t("failed_to_save") || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-600">{t("invalid_user_id") || "Invalid user id"}</div>;
  if (loading) return <div>{t("loading")}</div>;

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">{t("assign_tenant") || "Assign Tenant"}</h1>
          <p className="text-sm text-gray-500">
            {user?.email} · {(user?.first_name ?? "")} {(user?.last_name ?? "")}
          </p>
        </div>
        <button
          type="button"
          className="px-3 py-2 rounded border"
          onClick={() => navigate(-1)}
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("back") || "Back"}
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("tenant")}</label>
        <select
          className="border rounded px-3 py-2 w-full"
          disabled={!canEdit}
          value={tenantId}
          onChange={(e) => setTenantId(e.target.value)}
        >
          <option value="">{t("global_no_tenant") || "— No tenant (global) —"}</option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        {!canEdit && (
          <p className="text-xs text-gray-500">
            {t("only_superuser_can_change_role_tenant") || "Only superusers can change tenant."}
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <button
          className="px-4 py-2 rounded border"
          onClick={() => navigate(-1)}
          type="button"
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("cancel") || "Cancel"}
        </button>
        <button
          className="px-4 py-2 rounded text-white disabled:opacity-60"
          onClick={handleSave}
          disabled={!canEdit || saving}
          type="button"
          style={{ background: PRIMARY }}
        >
          {saving ? (t("saving") || "Saving…") : (t("save") || "Save")}
        </button>
      </div>
    </div>
  );
}
