import React, { useState } from "react";
import UserForm from "../components/UserForm";
import { createUser } from "@/api/users";
import { useNavigate } from "react-router-dom";
import { useI18n } from "@/i18n/useI18n";

/* primary color helper */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

type AxiosLikeError = { response?: { data?: unknown } };

export default function NewUser() {
  const nav = useNavigate();
  const { t } = useI18n("common");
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
      // toa ujumbe mfupi, usionyeshe JSON mrefu usio na msaada
      const msg =
        payloadObj && typeof payloadObj === "object"
          ? "Failed to create user" // unaweza kutafsiri: t("failed_to_create_user")
          : "Failed to create user";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("new_user") || "New User"}</h1>
        <button
          type="button"
          className="px-3 py-2 rounded border"
          onClick={() => nav(-1)}
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("back") || "Back"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <UserForm onSubmit={handleSubmit} loading={saving} />
    </div>
  );
}
