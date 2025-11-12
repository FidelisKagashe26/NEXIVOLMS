import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { useAuth } from "../hooks";
import { usePermissions } from "../../../providers/PermissionsProvider";
import api from "../../../lib/axios";
import { setActiveTenantId } from "../../tenants/session";
import { useTheme } from "../../theme/ThemeProvider";
import { useI18n } from "../../../i18n/useI18n";

type MeResponse = {
  permissions?: string[];
  role?: string | null;
  tenant?: string | { id?: string } | null;
};

const ME_ENDPOINT = "/api/v1/auth/me";

function isTenantAdmin(role?: string | null): boolean {
  if (!role) return false;
  const r = role.toLowerCase().replace(/\s+/g, "_");
  return r.includes("tenant_admin") || (r.includes("tenant") && r.includes("admin"));
}

function toErrMsg(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Login failed";
}

function LangToggleTop() {
  const { lang, setLang } = useI18n();
  return (
    <div className="inline-flex items-center rounded border bg-white dark:bg-[#151821] dark:border-gray-800">
      <button
        className={`px-2 py-1 text-xs ${lang === "en" ? "bg-gray-100 dark:bg-white/10 font-medium" : ""}`}
        onClick={() => setLang("en")}
        type="button"
        aria-label="Switch to English"
      >
        EN
      </button>
      <button
        className={`px-2 py-1 text-xs border-l dark:border-gray-800 ${lang === "sw" ? "bg-gray-100 dark:bg-white/10 font-medium" : ""}`}
        onClick={() => setLang("sw")}
        type="button"
        aria-label="Badilisha hadi Kiswahili"
      >
        SW
      </button>
    </div>
  );
}

function ThemeToggleTop() {
  const { dark, toggleDark } = useTheme();
  const { t } = useI18n("common");
  return (
    <button
      type="button"
      onClick={toggleDark}
      className="inline-flex items-center gap-1 rounded-md border bg-white dark:bg-[#151821] dark:border-gray-800 px-2 py-1 text-xs"
      title={dark ? t("switch_to_light", "Switch to Light mode") : t("switch_to_dark", "Switch to Dark mode")}
    >
      {dark ? <Moon size={14} /> : <Sun size={14} />}
      {dark ? t("dark", "Dark") : t("light", "Light")}
    </button>
  );
}

export default function Login() {
  const { signIn } = useAuth();
  const { setPermissions } = usePermissions();
  const [q] = useSearchParams();
  const next = q.get("next") || "/";
  const { t } = useI18n("common");
  const { dark } = useTheme();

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

      try {
        if (remember) localStorage.setItem("login_email", email);
        else localStorage.removeItem("login_email");
      } catch { /* ignore */ }

      try {
        const me = await api.get<MeResponse>(ME_ENDPOINT);
        const perms = Array.isArray(me.data?.permissions) ? me.data.permissions : [];
        const finalPerms = isTenantAdmin(me.data?.role) ? ["*", ...perms] : perms;
        setPermissions(finalPerms);

        const t = me.data?.tenant;
        const tId = typeof t === "string" ? t : (t?.id ? String(t.id) : null);
        if (tId) setActiveTenantId(tId);
      } catch {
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
    <div className="min-h-screen grid place-items-center bg-gray-50 dark:bg-[#0b0b0e] text-slate-900 dark:text-slate-200">
      {/* Top controls: Language & Theme */}
      <div className="fixed top-3 right-3 flex items-center gap-2">
        <LangToggleTop />
        <ThemeToggleTop />
      </div>

      <form
        onSubmit={submit}
        className="w-[92%] max-w-[380px] bg-white dark:bg-[#0f1115] p-6 rounded-xl shadow border border-gray-200 dark:border-gray-800"
      >
        <div className="mb-4 text-center">
          <div className="mx-auto h-10 w-10 rounded-lg" style={{ background: "var(--color-primary,#4f46e5)" }} />
          <h2 className="font-semibold text-xl mt-2">{t("sign_in", "Sign In")}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {dark ? t("welcome_back_dark", "Welcome back — Dark theme on") : t("welcome_back", "Welcome back")}
          </p>
        </div>

        {err && (
          <div className="text-red-600 mb-3 text-sm rounded border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 px-3 py-2" role="alert">
            {err}
          </div>
        )}

        <div className="grid gap-3">
          <label className="grid gap-1">
            <span className="text-sm">{t("email", "Email")}</span>
            <input
              className="border rounded px-3 py-2 bg-white dark:bg-[#11141b] border-gray-300 dark:border-gray-700"
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm">{t("password", "Password")}</span>
            <div className="flex">
              <input
                className="border rounded-l px-3 py-2 flex-1 bg-white dark:bg-[#11141b] border-gray-300 dark:border-gray-700"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="border rounded-r px-3 py-2 text-sm bg-gray-50 dark:bg-[#151821] border-gray-300 dark:border-gray-700 inline-flex items-center gap-1"
                onClick={()=>setShowPw(s=>!s)}
                aria-label={showPw ? t("hide_password", "Hide password") : t("show_password", "Show password")}
                title={showPw ? t("hide_password", "Hide password") : t("show_password", "Show password")}
              >
                {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                <span className="hidden sm:inline">{showPw ? t("hide", "Hide") : t("show", "Show")}</span>
              </button>
            </div>
          </label>

          <label className="inline-flex items-center gap-2 text-sm select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e)=>setRemember(e.target.checked)}
            />
            <span>{t("remember_email", "Remember email")}</span>
          </label>

          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div />
            <Link to="/auth/forgot" className="text-[var(--color-primary,#4f46e5)] hover:underline">
              {t("forgot_password", "Forgot password?")}
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full rounded bg-[var(--color-primary,#4f46e5)] text-white py-2 disabled:opacity-50"
        >
          {loading ? t("signing_in", "Signing in…") : t("login", "Login")}
        </button>
      </form>
    </div>
  );
}
