import React, { useState } from 'react';
import { changePassword } from '@/api/authApi';

export default function Security() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword]   = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null); setErr(null);
    try {
      await changePassword({ old_password: oldPassword, new_password: newPassword });
      setMsg('Password changed successfully.');
      setOldPassword(''); setNewPassword('');
    } catch (e) {
      const text = e instanceof Error ? e.message : 'Failed to change password';
      setErr(text);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-xl font-semibold mb-4">Security</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Current Password</label>
          <input type="password" value={oldPassword} onChange={(ev) => setOldPassword(ev.target.value)}
                 className="border rounded px-3 py-2 w-full" required />
        </div>
        <div>
          <label className="block text-sm mb-1">New Password</label>
          <input type="password" value={newPassword} onChange={(ev) => setNewPassword(ev.target.value)}
                 className="border rounded px-3 py-2 w-full" required />
        </div>
        <button disabled={busy} className="bg-black text-white px-4 py-2 rounded disabled:opacity-50">
          {busy ? 'Saving…' : 'Change Password'}
        </button>

        {msg && <p className="text-green-700 text-sm">{msg}</p>}
        {err && <p className="text-red-700 text-sm">{err}</p>}
      </form>
    </div>
  );
}
