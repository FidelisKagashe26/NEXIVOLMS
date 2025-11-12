import React, { useEffect, useMemo, useState } from "react";
import api from "../../../lib/axios";

type Me = {
  id: string;
  email: string;
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  role?: string | null;
  tenant?: string | null;
  is_superuser?: boolean;
  is_staff?: boolean;
};

type Theme = "light" | "dark" | "auto";
type Lang = "en" | "sw";

const ME_ENDPOINT = "/api/v1/auth/me";
const ME_UPDATE_ENDPOINT = "/api/v1/auth/me"; // PATCH { username?: string }
const PREFERENCES_KEYS = {
  theme: "pref.theme",
  primary: "pref.primary",
  secondary: "pref.secondary",
  lang: "pref.lang",
};

function isTenantAdmin(role?: string | null): boolean {
  if (!role) return false;
  const r = role.toLowerCase().replace(/\s+/g, "_");
  return r.includes("tenant_admin") || (r.includes("tenant") && r.includes("admin"));
}

/* ---------- Theme handling without `any` on window ---------- */
let mqDark: MediaQueryList | null = null;
let mqListener: ((e: MediaQueryListEvent) => void) | null = null;

function cleanupThemeListener(): void {
  if (mqDark && mqListener) {
    mqDark.removeEventListener("change", mqListener);
  }
  mqDark = null;
  mqListener = null;
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  const query = window.matchMedia("(prefers-color-scheme: dark)");

  cleanupThemeListener();

  if (theme === "auto") {
    root.classList.toggle("dark", query.matches);
    mqDark = query;
    mqListener = (e: MediaQueryListEvent) => {
      root.classList.toggle("dark", e.matches);
    };
    mqDark.addEventListener("change", mqListener);
    return;
  }

  root.classList.toggle("dark", theme === "dark");
}

function applyColors(primary?: string, secondary?: string): void {
  const root = document.documentElement;
  if (primary) root.style.setProperty("--color-primary", primary);
  if (secondary) root.style.setProperty("--color-secondary", secondary);
}

function applyLang(lang: Lang): void {
  document.documentElement.lang = lang;
}

export default function Profile() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  // editable fields
  const [username, setUsername] = useState<string>("");

  // preferences
  const [theme, setTheme] = useState<Theme>("auto");
  const [primary, setPrimary] = useState<string>("#4f46e5");
  const [secondary, setSecondary] = useState<string>("#0ea5e9");
  const [lang, setLang] = useState<Lang>("en");

  const canEditStrong = useMemo(
    () => Boolean(me?.is_superuser || isTenantAdmin(me?.role)),
    [me]
  );

  // Load me + prefs
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<Me>(ME_ENDPOINT);
        setMe(res.data);
        setUsername(res.data.username ?? "");
      } catch {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }

      try {
        const sTheme = (localStorage.getItem(PREFERENCES_KEYS.theme) as Theme) || "auto";
        const sPrimary = localStorage.getItem(PREFERENCES_KEYS.primary) || "#4f46e5";
        const sSecondary = localStorage.getItem(PREFERENCES_KEYS.secondary) || "#0ea5e9";
        const sLang = (localStorage.getItem(PREFERENCES_KEYS.lang) as Lang) || "en";
        setTheme(sTheme);
        setPrimary(sPrimary);
        setSecondary(sSecondary);
        setLang(sLang);
        applyTheme(sTheme);
        applyColors(sPrimary, sSecondary);
        applyLang(sLang);
      } catch {
        /* ignore */
      }
    })();

    // Cleanup on unmount to avoid dangling listener
    return () => cleanupThemeListener();
  }, []);

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setOk(null);
    try {
      // Username change only (other fields read-only here)
      if (me) {
        await api.patch(ME_UPDATE_ENDPOINT, { username });
        setOk("Profile saved");
      }

      // Save preferences (local only)
      localStorage.setItem(PREFERENCES_KEYS.theme, theme);
      localStorage.setItem(PREFERENCES_KEYS.primary, primary);
      localStorage.setItem(PREFERENCES_KEYS.secondary, secondary);
      localStorage.setItem(PREFERENCES_KEYS.lang, lang);

      // Apply immediately
      applyTheme(theme);
      applyColors(primary, secondary);
      applyLang(lang);

      setOk("Profile & preferences saved");
    } catch {
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-6">Loading…</div>;
  if (!me) return <div className="p-6 text-red-600">Failed to load profile</div>;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-xl font-semibold">My Profile</h1>

      {error && <div className="text-red-600 text-sm">{error}</div>}
      {ok && <div className="text-green-700 text-sm">{ok}</div>}

      <form onSubmit={saveProfile} className="space-y-6">
        {/* Account (mostly read-only) */}
        <div className="card card-p space-y-3">
          <div className="font-medium">Account</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Email</span>
              <input className="border rounded px-3 py-2 bg-gray-100" value={me.email ?? ""} readOnly />
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Phone</span>
              <input className="border rounded px-3 py-2 bg-gray-100" value={me.phone ?? ""} readOnly />
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Role</span>
              <input className="border rounded px-3 py-2 bg-gray-100" value={me.role ?? ""} readOnly />
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Tenant</span>
              <input className="border rounded px-3 py-2 bg-gray-100" value={me.tenant ?? ""} readOnly />
            </label>

            <label className="grid gap-1 sm:col-span-2">
              <span className="text-sm text-gray-600">Username (you can change this)</span>
              <input
                className="border rounded px-3 py-2"
                value={username}
                onChange={(e)=>setUsername(e.target.value)}
                placeholder="username"
              />
            </label>

            {canEditStrong && (
              <div className="sm:col-span-2 text-xs text-gray-500">
                You are an admin. Strong data (email/phone/role/tenant) should be changed in the Admin area.
              </div>
            )}
          </div>
        </div>

        {/* Preferences */}
        <div className="card card-p space-y-3">
          <div className="font-medium">Preferences</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Theme</span>
              <select
                className="border rounded px-3 py-2"
                value={theme}
                onChange={(e)=>setTheme(e.target.value as Theme)}
              >
                <option value="auto">Auto (system)</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Primary Color</span>
              <input
                type="color"
                className="border rounded px-3 py-2 h-10"
                value={primary}
                onChange={(e)=>setPrimary(e.target.value)}
              />
              <input
                className="border rounded px-3 py-2"
                value={primary}
                onChange={(e)=>setPrimary(e.target.value)}
                placeholder="#4f46e5"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Secondary Color</span>
              <input
                type="color"
                className="border rounded px-3 py-2 h-10"
                value={secondary}
                onChange={(e)=>setSecondary(e.target.value)}
              />
              <input
                className="border rounded px-3 py-2"
                value={secondary}
                onChange={(e)=>setSecondary(e.target.value)}
                placeholder="#0ea5e9"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-gray-600">Language</span>
              <select
                className="border rounded px-3 py-2"
                value={lang}
                onChange={(e)=>setLang(e.target.value as Lang)}
              >
                <option value="en">English</option>
                <option value="sw">Kiswahili</option>
              </select>
            </label>
          </div>
        </div>

        <button
          disabled={saving}
          className="px-4 py-2 rounded bg-slate-800 text-white disabled:opacity-50"
          type="submit"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
