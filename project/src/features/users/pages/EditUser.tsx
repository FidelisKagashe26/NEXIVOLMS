// src/features/users/pages/EditUser.tsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getUser, updateUser, User } from "@/api/users";
import { listRoles } from "@/api/roles";
import type { Role } from "@/api/roles";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const PRIMARY = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);
  const inputCls =
    "border rounded px-3 py-2 text-sm w-full " +
    "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-0 " +
    "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500";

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
        const [u, r] = await Promise.all([getUser(id), listRoles().then((pg) => pg.results)]);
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
        email: email.trim(),
        first_name: firstName,
        last_name: lastName,
        phone: phone || null,
        role: roleId || null,
        is_active: isActive,
      });
      setUser(updated);
      setEmail(updated.email);
      alert(t("saved") || "Saved");
    } catch (e) {
      let msg = t("failed_to_save") || "Failed to save";
      const err = e as { response?: { data?: unknown } };
      if (err.response?.data && typeof err.response.data === "object") {
        msg = JSON.stringify(err.response.data);
      }
      alert(msg);
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-600">{t("invalid_user_id") || "Invalid user id"}</div>;
  if (loading) return <div>{t("loading")}</div>;
  if (!user) return <div>{t("user_not_found") || "User not found."}</div>;

  return (
    <div className="max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("edit_user") || "Edit User"}</h1>
        <div className="text-sm flex gap-2">
          <Link
            className="px-2 py-1 rounded border"
            style={{ borderColor: PRIMARY, color: PRIMARY }}
            to={`/admin/users/${id}/tenant`}
          >
            {t("assign_tenant") || "Assign Tenant"}
          </Link>
          <Link
            className="px-2 py-1 rounded border"
            style={{ borderColor: PRIMARY, color: PRIMARY }}
            to={`/admin/users/${id}/password`}
          >
            {t("set_password") || "Set Password"}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm mb-1 dark:text-gray-200">{t("email") || "Email"}</label>
          <input
            className={inputCls}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1 dark:text-gray-200">{t("first_name") || "First name"}</label>
          <input className={inputCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1 dark:text-gray-200">{t("last_name") || "Last name"}</label>
          <input className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1 dark:text-gray-200">{t("phone") || "Phone"}</label>
          <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1 dark:text-gray-200">{t("role") || "Role"}</label>
          <select className={inputCls} value={roleId} onChange={(e) => setRoleId(e.target.value)}>
            <option value="">{t("none") || "— None —"}</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.tenant ? "" : " (global)"}
              </option>
            ))}
          </select>
        </div>
        <label className="col-span-2 inline-flex items-center gap-2">
          <input
            id="is_active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <span className="text-sm">{t("active") || "Active"}</span>
        </label>
      </div>

      <div className="flex gap-2">
        <button
          className="px-4 py-2 rounded border"
          onClick={() => nav(-1)}
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("back") || "Back"}
        </button>
        <button
          className="px-4 py-2 rounded text-white disabled:opacity-60"
          onClick={save}
          disabled={saving}
          style={{ background: PRIMARY }}
        >
          {saving ? (t("saving") || "Saving…") : (t("save") || "Save")}
        </button>
      </div>
    </div>
  );
}
