import React, { useState } from "react";
import { changePassword } from "../../../api/auth";

export default function ChangePassword() {
  const [old_password, setOld] = useState("");
  const [new_password, setNew] = useState("");
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setOk(null); setErr(null); setLoading(true);
    try {
      await changePassword({ old_password, new_password });
      setOk("Password changed successfully.");
      setOld(""); setNew("");
    } catch (e) {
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
          <input type="password" className="border rounded w-full p-2" value={old_password} onChange={(e) => setOld(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm mb-1">New password</label>
          <input type="password" className="border rounded w-full p-2" value={new_password} onChange={(e) => setNew(e.target.value)} required />
        </div>
        <button disabled={loading} className="px-4 py-2 rounded bg-black text-white">{loading ? "Saving..." : "Save"}</button>
        {ok && <p className="text-green-700 text-sm mt-2">{ok}</p>}
        {err && <p className="text-red-700 text-sm mt-2">{err}</p>}
      </form>
    </div>
  );
}
