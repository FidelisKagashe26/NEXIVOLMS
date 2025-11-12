import React, { useState } from "react";
import { changePassword } from "../../../api/auth";

export default function ChangePassword() {
  const [old_password, setOld] = useState("");
  const [new_password1, setNew1] = useState("");
  const [new_password2, setNew2] = useState("");
  const [show, setShow] = useState(false);

  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = !loading && !!old_password && !!new_password1 && new_password1 === new_password2;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOk(null);
    setErr(null);
    if (new_password1 !== new_password2) {
      setErr("New passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await changePassword({ old_password, new_password1, new_password2 });
      setOk("Password changed successfully.");
      setOld("");
      setNew1("");
      setNew2("");
    } catch {
      setErr("Failed to change password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-xl font-semibold mb-4">Change Password</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-sm mb-1">Old password</label>
          <input
            type={show ? "text" : "password"}
            className="border rounded w-full p-2"
            value={old_password}
            onChange={(e) => setOld(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1">New password</label>
          <input
            type={show ? "text" : "password"}
            className="border rounded w-full p-2"
            value={new_password1}
            onChange={(e) => setNew1(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Confirm new password</label>
          <input
            type={show ? "text" : "password"}
            className="border rounded w-full p-2"
            value={new_password2}
            onChange={(e) => setNew2(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm select-none">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          <span>Show passwords</span>
        </label>

        <button
          disabled={!canSubmit}
          className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
          type="submit"
        >
          {loading ? "Saving..." : "Save"}
        </button>

        {ok && <p className="text-green-700 text-sm mt-2">{ok}</p>}
        {err && <p className="text-red-700 text-sm mt-2">{err}</p>}
      </form>
    </div>
  );
}
