// src/features/account/pages/ChangePassword.tsx
import React, { useState } from "react";
import { changePassword, logout } from "@/api/authApi";
import { useNavigate } from "react-router-dom";

type FieldErrs = Partial<
  Record<"old_password" | "new_password1" | "new_password2" | "detail", string>
>;

export default function ChangePasswordPage() {
  const nav = useNavigate();

  const [old_password, setOld] = useState("");
  const [new_password1, setN1] = useState("");
  const [new_password2, setN2] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrs>({});

  const canSubmit =
    !!old_password && new_password1.length >= 8 && new_password1 === new_password2;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    setErrors({});

    try {
      await changePassword({ old_password, new_password1, new_password2 });
      // salama: force re-login baada ya kubadilisha password
      logout();
      nav("/auth/login?changed=1", { replace: true });
    } catch (error: unknown) {
      const resp = (error as { response?: { data?: unknown } }).response;
      const data = (resp?.data ?? {}) as Record<string, unknown>;
      const next: FieldErrs = {};

      for (const [k, v] of Object.entries(data)) {
        if (k === "old_password" || k === "new_password1" || k === "new_password2" || k === "detail") {
          next[k as keyof FieldErrs] = Array.isArray(v) ? v.join(" ") : String(v);
        }
      }
      if (Object.keys(next).length === 0) {
        next.detail = "Failed to change password. Please try again.";
      }
      setErrors(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 max-w-md">
      <h1 className="text-xl font-semibold mb-4">Change Password</h1>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Current password</label>
          <input
            type="password"
            className="mt-1 w-full border rounded px-3 py-2"
            value={old_password}
            onChange={(e) => setOld(e.target.value)}
            autoComplete="current-password"
            required
          />
          {errors.old_password && (
            <p className="text-xs text-red-600 mt-1">{errors.old_password}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium">New password</label>
          <input
            type="password"
            className="mt-1 w-full border rounded px-3 py-2"
            value={new_password1}
            onChange={(e) => setN1(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
          {errors.new_password1 && (
            <p className="text-xs text-red-600 mt-1">{errors.new_password1}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium">Confirm new password</label>
          <input
            type="password"
            className="mt-1 w-full border rounded px-3 py-2"
            value={new_password2}
            onChange={(e) => setN2(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
          {errors.new_password2 && (
            <p className="text-xs text-red-600 mt-1">{errors.new_password2}</p>
          )}
        </div>

        {errors.detail && <p className="text-sm text-red-600">{errors.detail}</p>}

        <button
          type="submit"
          disabled={!canSubmit || saving}
          className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
        >
          {saving ? "Changing..." : "Change password"}
        </button>
      </form>
    </div>
  );
}
