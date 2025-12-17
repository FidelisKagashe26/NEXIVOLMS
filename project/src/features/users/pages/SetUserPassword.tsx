import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminSetPassword } from "@/api/users";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

export default function SetUserPasswordPage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const [new1, setNew1] = useState("");
  const [new2, setNew2] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = new1.length >= 8 && new1 === new2;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !canSubmit) return;
    setSaving(true);
    setError(null);
    try {
      await adminSetPassword(id, { new_password1: new1, new_password2: new2 });
      alert(t("saved") || "Password set successfully");
      nav(-1);
    } catch {
      setError(t("failed_to_save") || "Failed to set password");
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-600">{t("invalid_user_id") || "Invalid user id"}</div>;

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold mb-4">{t("set_password") || "Set User Password"}</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">{t("new_password") || "New password"}</label>
          <input type="password" className="border rounded w-full px-3 py-2" value={new1} onChange={(ev) => setNew1(ev.currentTarget.value)} minLength={8} required autoComplete="new-password" />
        </div>
        <div>
          <label className="block text-sm mb-1">{t("confirm_new_password") || "Confirm new password"}</label>
          <input type="password" className="border rounded w-full px-3 py-2" value={new2} onChange={(ev) => setNew2(ev.currentTarget.value)} minLength={8} required autoComplete="new-password" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button type="button" className="px-4 py-2 rounded border" onClick={() => nav(-1)} style={{ borderColor: PRIMARY, color: PRIMARY }}>
            {t("cancel")}
          </button>
          <button type="submit" className="px-4 py-2 rounded text-white disabled:opacity-60" disabled={!canSubmit || saving} style={{ background: PRIMARY }}>
            {saving ? (t("saving") || "Saving…") : (t("save") || "Save")}
          </button>
        </div>
      </form>
    </div>
  );
}
