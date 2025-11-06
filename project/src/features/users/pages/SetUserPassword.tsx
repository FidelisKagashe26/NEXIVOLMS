// src/features/users/pages/SetUserPassword.tsx
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminSetPassword } from "@/api/users";

export default function SetUserPasswordPage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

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
      alert("Password set successfully");
      nav(-1);
    } catch {
      setError("Failed to set password");
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-600">Invalid user id</div>;

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold mb-4">Set User Password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">New password</label>
          <input
            type="password"
            className="border rounded w-full px-3 py-2"
            value={new1}
            onChange={(ev) => setNew1(ev.currentTarget.value)}
            minLength={8}
            required
            autoComplete="new-password"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Confirm new password</label>
          <input
            type="password"
            className="border rounded w-full px-3 py-2"
            value={new2}
            onChange={(ev) => setNew2(ev.currentTarget.value)}
            minLength={8}
            required
            autoComplete="new-password"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button type="button" className="px-4 py-2 bg-gray-100 rounded" onClick={() => nav(-1)}>
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
            disabled={!canSubmit || saving}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
