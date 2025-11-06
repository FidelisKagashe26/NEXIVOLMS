import React, { useEffect, useState } from "react";
import TenantForm from "../components/TenantForm";
import { getTenant, updateTenant } from "../api";
import type { Tenant } from "../types";
import { useNavigate, useParams } from "react-router-dom";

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

  async function handleSubmit(payload: Partial<Tenant>) {
    setSaving(true);
    setErr(null);
    try {
      await updateTenant(id, payload);
      nav("..", { replace: true });
    } catch (e: unknown) {
      setErr(extractErrorMessage(e, "Failed to update tenant"));
    } finally {
      setSaving(false);
    }
  }

  // wrapper to satisfy unknown TenantForm signature without using `any`
  const onSubmit: (values: unknown) => Promise<void> = async (values) =>
    handleSubmit(values as Partial<Tenant>);

  if (loading) return <div>Loading…</div>;
  if (err) return <div className="text-red-600 text-sm">{err}</div>;
  if (!initial) return <div>Not found</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Edit Tenant</h1>
      <TenantForm initial={initial} onSubmit={onSubmit} loading={saving} />
    </div>
  );
}
