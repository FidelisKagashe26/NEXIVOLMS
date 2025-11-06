// src/features/users/pages/EditUser.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getUser, updateUser, User } from "@/api/users";
import { listRoles } from "@/api/roles";
import type { Role } from "@/api/roles";

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState<string | "">("");
  const [roleId, setRoleId] = useState<string | "">("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const [u, r] = await Promise.all([
          getUser(id),
          listRoles().then((pg) => pg.results),
        ]);
        setUser(u);
        setEmail(u.email || "");
        setFirstName(u.first_name || "");
        setLastName(u.last_name || "");
        setPhone(u.phone ?? "");
        setRoleId(u.role ?? "");
        setIsActive(u.is_active);
        setRoles(r);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  async function save() {
    if (!id) return;
    setSaving(true);
    try {
      const updated = await updateUser(id, {
        email: email.trim(),            // ⬅️ now sent
        first_name: firstName,
        last_name: lastName,
        phone: phone || null,
        role: roleId || null,
        is_active: isActive,
      });
      setUser(updated);
      setEmail(updated.email);
      alert("Saved");
    } catch (e) {
      // surface server validation (e.g., unique email) if present
      let msg = "Failed to save";
      const err = e as { response?: { data?: unknown } };
      if (err.response?.data && typeof err.response.data === "object") {
        msg = JSON.stringify(err.response.data);
      }
      alert(msg);
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-600">Invalid user id</div>;
  if (loading) return <div>Loading…</div>;
  if (!user) return <div>User not found.</div>;

  return (
    <div className="max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Edit User</h1>
        <div className="text-sm space-x-3">
          <Link className="underline" to={`/admin/users/${id}/tenant`}>Assign Tenant</Link>
          <Link className="underline" to={`/admin/users/${id}/password`}>Set Password</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm mb-1">Email</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1">First name</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Last name</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Phone</label>
          <input
            className="border rounded w-full px-3 py-2"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Role</label>
          <select
            className="border rounded w-full px-3 py-2"
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
          >
            <option value="">— None —</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.tenant ? "" : " (global)"}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <input
            id="is_active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <label htmlFor="is_active" className="text-sm">Active</label>
        </div>
      </div>

      <div className="flex gap-2">
        <button className="px-4 py-2 rounded bg-gray-100" onClick={() => nav(-1)}>Back</button>
        <button
          className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
