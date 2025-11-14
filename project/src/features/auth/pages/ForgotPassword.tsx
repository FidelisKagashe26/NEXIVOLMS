import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../../i18n/useI18n";
import api from "../../../lib/axios";
import { useUI } from "@/features/ui";

export default function ForgotPassword() {
  const { t } = useI18n("common");
  const { withLoader } = useUI();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setErr(null);

    await withLoader(async () => {
      setLoading(true);
      try {
        await api.post("/api/v1/auth/forgot-password", { email });
        setSent(true);
      } catch {
        setErr(t("forgot_error", "Could not send reset link"));
      } finally {
        setLoading(false);
      }
    }, t("sending", "Sending…"));
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50 dark:bg-[#0b0b0e] text-slate-900 dark:text-slate-200">
      <form
        onSubmit={submit}
        className="w-[92%] max-w-[380px] bg-white dark:bg-[#0f1115] p-6 rounded-xl shadow border border-gray-200 dark:border-gray-800"
      >
        <h2 className="font-semibold text-xl mb-1">{t("reset_password", "Reset password")}</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
          {t("reset_desc", "Enter your email and we'll send you a reset link.")}
        </p>

        {sent ? (
          <div className="text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded px-3 py-2 text-sm">
            {t("reset_sent", "Check your email for the reset link.")}
          </div>
        ) : (
          <>
            {err && (
              <div className="text-red-600 mb-2 text-sm" role="alert">
                {err}
              </div>
            )}
            <label className="grid gap-1 mb-3">
              <span className="text-sm">{t("email", "Email")}</span>
              <input
                className="border rounded px-3 py-2 bg-white dark:bg-[#11141b] border-gray-300 dark:border-gray-700"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-[var(--color-primary,#4f46e5)] text-white py-2 disabled:opacity-50"
            >
              {loading ? t("sending", "Sending…") : t("send_reset_link", "Send reset link")}
            </button>
          </>
        )}

        <div className="text-center mt-3">
          <Link to="/auth/login" className="text-[var(--color-primary,#4f46e5)] hover:underline text-sm">
            {t("back_to_login", "Back to login")}
          </Link>
        </div>
      </form>
    </div>
  );
}
