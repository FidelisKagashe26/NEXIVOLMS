import React, { useMemo, useState } from "react";
import TenantForm from "../components/TenantForm";
import { createTenant } from "../api";
import { useNavigate } from "react-router-dom";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export default function NewTenant() {
  const nav = useNavigate();
  const { t } = useI18n("tenants");
  const primary = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(payload: Parameters<typeof createTenant>[0]) {
    setSaving(true);
    setErr(null);
    try {
      await createTenant(payload);
      nav("..", { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : t("failed_create"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("new_tenant")}</h1>
        <button
          className="px-3 py-2 rounded border"
          onClick={() => nav(-1)}
          style={{ borderColor: primary, color: primary }}
        >
          {t("back")}
        </button>
      </div>

      {err && <p className="text-sm text-red-600">{err}</p>}
      <TenantForm onSubmit={handleSubmit} loading={saving} />
    </div>
  );
}
