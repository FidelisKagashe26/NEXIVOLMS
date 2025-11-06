// src/features/auth/pages/Login.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks";
import { usePermissions } from "../../../providers/PermissionsProvider";
import api from "../../../lib/axios";

type MeResponse = {
  permissions?: string[];
  role?: string | null;
};

const ME_ENDPOINT = "/api/v1/auth/me/";

// heuristics ndogo kutambua tenant admin
function isTenantAdmin(role?: string | null): boolean {
  if (!role) return false;
  const r = role.toLowerCase().replace(/\s+/g, "_");
  return r.includes("tenant_admin") || r.includes("tenant") && r.includes("admin");
}

function toErrMsg(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Login failed";
}

export default function Login() {
  const { signIn } = useAuth();
  const { setPermissions } = usePermissions();
  const [q] = useSearchParams();
  const next = q.get("next") || "/";

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPw, setShowPw] = useState<boolean>(false);
  const [remember, setRemember] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const nav = useNavigate();

  // Prefill from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("login_email");
      if (saved) setEmail(saved);
    } catch { /* ignore */ }
  }, []);

  const submit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      await signIn(email, password);

      // remember email
      try {
        if (remember) localStorage.setItem("login_email", email);
        else localStorage.removeItem("login_email");
      } catch { /* ignore */ }

      // fetch permissions
      try {
        const me = await api.get<MeResponse>(ME_ENDPOINT);
        const perms = Array.isArray(me.data?.permissions) ? me.data.permissions : [];
        const finalPerms = isTenantAdmin(me.data?.role) ? ["*", ...perms] : perms;
        setPermissions(finalPerms);
      } catch {
        // kama /me haipatikani, usizuie login; weka empty perms ili UI ipunguze access
        setPermissions([]);
      }

      nav(next, { replace: true });
    } catch (eUnknown) {
      setErr(toErrMsg(eUnknown));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50">
      <form onSubmit={submit} className="w-[360px] bg-white p-6 rounded-xl shadow border">
        <h2 className="font-semibold text-xl mb-3">Sign In</h2>

        {err && <div className="text-red-600 mb-2 text-sm" role="alert">{err}</div>}

        <div className="grid gap-3">
          <label className="grid gap-1">
            <span className="text-sm">Email</span>
            <input
              className="border rounded px-3 py-2"
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm">Password</span>
            <div className="flex">
              <input
                className="border rounded-l px-3 py-2 flex-1 border-r-0"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="border rounded-r px-3 py-2 text-sm bg-gray-50"
                onClick={()=>setShowPw(s=>!s)}
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <label className="inline-flex items-center gap-2 text-sm select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e)=>setRemember(e.target.checked)}
            />
            <span>Remember email</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full rounded bg-slate-800 text-white py-2 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Login"}
        </button>
      </form>
    </div>
  );
}
