import React, { useState } from "react";
import UserForm from "../components/UserForm";
import { createUser } from "@/api/users";
import { useNavigate } from "react-router-dom";

type AxiosLikeError = { response?: { data?: unknown } };

export default function NewUser() {
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(payload: Parameters<typeof createUser>[0]) {
    setSaving(true);
    setError(null);
    try {
      await createUser(payload);
      nav("..", { replace: true });
    } catch (e) {
      const maybeResp = e as AxiosLikeError;
      const payloadObj = maybeResp.response?.data;
      const msg =
        payloadObj && typeof payloadObj === "object"
          ? JSON.stringify(payloadObj)
          : "Failed to create user";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">New User</h1>
      {error && <p className="text-sm text-red-600 break-all">{error}</p>}

      {/* Form now includes optional Tenant select */}
      <UserForm onSubmit={handleSubmit} loading={saving} />

      <p className="text-xs text-gray-500">
        Tip: Kama wewe ni <b>superuser</b>, unaweza kuchagua <b>Tenant</b> hapa.
        Wasio superuser, backend itaambatanisha tenant yao moja kwa moja. Ukiwacha
        Tenant tupu pia ni sawa—lakini ukichagua <b>Role</b> ya tenant fulani hakikisha
        Tenant imeendana (au tumia role ya <i>global</i>).
      </p>
    </div>
  );
}
