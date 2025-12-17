import React, { useEffect, useState, useMemo } from "react";
import TenantForm from "../components/TenantForm";
import { getTenant, updateTenant } from "../api";
import type { Tenant } from "../types";
import { useNavigate, useParams } from "react-router-dom";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function extractErrorMessage(err: unknown, fallback = "Failed to load"): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: unknown } }).response;
    const data = resp?.data as { detail?: string; non_field_errors?: string[] } | undefined;
    if (data?.detail) return data.detail;
    if (data?.non_field_errors?.length) return data.non_field_errors.join(", ");
  }
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return fallback;
}

export default function EditTenant() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const { t } = useI18n("tenants");

  const primary = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const [initial, setInitial] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await getTenant(id);
        if (alive) setInitial(data);
      } catch (e: unknown) {
        if (alive) setErr(extractErrorMessage(e));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  // Map to API shape to avoid TS2345 (sender_id must be string | undefined, not null)
  function toApiPayload(p: Partial<Tenant>) {
    return {
      name: p.name,
      code: p.code,
      sender_id: p.sender_id ?? undefined,
      primary_color: p.primary_color ?? undefined,
      secondary_color: p.secondary_color ?? undefined,
      // If your TenantForm returns a File or keeps existing URL, it should pass logo as File | null | undefined
      logo: (p as unknown as { logo?: File | null | undefined })?.logo,
    };
  }

  async function handleSubmit(payload: Partial<Tenant>) {
    setSaving(true);
    setErr(null);
    try {
      await updateTenant(id, toApiPayload(payload));
      nav("..", { replace: true });
    } catch (e: unknown) {
      setErr(extractErrorMessage(e, t("failed_update")));
    } finally {
      setSaving(false);
    }
  }

  const onSubmit: (values: unknown) => Promise<void> = async (values) =>
    handleSubmit(values as Partial<Tenant>);

  if (loading) return <div>{t("loading")}</div>;
  if (err) return <div className="text-red-600 text-sm">{err}</div>;
  if (!initial) return <div>{t("not_found")}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("edit_tenant")}</h1>
        <button
          className="px-3 py-2 rounded border"
          onClick={() => nav(-1)}
          style={{ borderColor: primary, color: primary }}
        >
          {t("back")}
        </button>
      </div>
      <TenantForm initial={initial} onSubmit={onSubmit} loading={saving} />
    </div>
  );
}
