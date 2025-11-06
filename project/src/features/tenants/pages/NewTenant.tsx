import React, { useState } from "react";
import TenantForm from "../components/TenantForm";
import { createTenant } from "../api";
import { useNavigate } from "react-router-dom";

export default function NewTenant() {
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(payload: Parameters<typeof createTenant>[0]) {
    setSaving(true);
    setErr(null);
    try {
      await createTenant(payload);
      nav("..", { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to create tenant");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">New Tenant</h1>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <TenantForm onSubmit={handleSubmit} loading={saving} />
    </div>
  );
}
