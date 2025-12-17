import React from "react";
import { Outlet } from "react-router-dom";
import { useQuery, useIsFetching } from "@tanstack/react-query";
import Sidebar from "./Sidebar/Sidebar";
import { Footer } from "./Footer";
import api from "../../lib/axios";
import { getActiveTenantId, setActiveTenantId } from "../../features/tenants/session";
import { applyTenantTheme } from "../../features/theme/applyTenantTheme";
import { useI18n } from "../../i18n/useI18n";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../features/theme/ThemeProvider";
import { useLogoutAction } from "@/features/auth/actions/useLogoutAction";
import { usePermissions } from "@/providers/PermissionsProvider";

type TenantHdr = {
  id: string;
  name: string;
  code: string;
  logo?: string | null;
  logo_url?: string | null;
  primary_color?: string | null;
  secondary_color?: string | null;
};

type Me = {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  avatar_url?: string | null;
  is_superuser?: boolean;
  role?: string | null;
  permissions?: string[];
  effective_permissions?: string[];
  tenant?: string | { id?: string } | null;
};

function cn(...p: Array<string | false | null | undefined>) {
  return p.filter(Boolean).join(" ");
}

function isTenantAdmin(role?: string | null): boolean {
  if (!role) return false;
  const r = role.toLowerCase().replace(/\s+/g, "_");
  return r.includes("tenant_admin") || (r.includes("tenant") && r.includes("admin"));
}

function GlobalLoaderBar() {
  const fetching = useIsFetching();
  if (!fetching) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-[120] pointer-events-none">
      <div className="h-0.5 bg-[var(--color-secondary,#0ea5e9)] animate-pulse" />
    </div>
  );
}

/** Desktop: EN/SW buttons */
function LangButtonsDesktop() {
  const { t, lang, setLang } = useI18n("common");
  return (
    <div className="hidden md:inline-flex h-8 items-center rounded-md overflow-hidden border border-gray-200 dark:border-gray-800 text-xs">
      <button
        className={cn("px-2 h-full", lang === "en" && "bg-gray-100 dark:bg-white/10 font-medium")}
        onClick={() => setLang("en")}
        type="button"
        aria-label="Switch to English"
      >
        EN
      </button>
      <button
        className={cn("px-2 h-full border-l dark:border-gray-800", lang === "sw" && "bg-gray-100 dark:bg-white/10 font-medium")}
        onClick={() => setLang("sw")}
        type="button"
        aria-label={t("switch_to_dark", "Badilisha hadi Kiswahili")}
      >
        SW
      </button>
    </div>
  );
}

/** Desktop: Light/Dark toggle */
function ThemeToggleDesktop() {
  const { t } = useI18n("common");
  const { dark, toggleDark } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleDark}
      className="hidden md:inline-flex h-8 items-center gap-1 rounded-md border bg-white dark:bg-[#151821] dark:border-gray-800 px-2 text-xs"
      title={dark ? t("switch_to_light", "Switch to Light mode") : t("switch_to_dark", "Switch to Dark mode")}
      style={{ borderColor: "var(--color-primary,#4f46e5)" }}
    >
      {dark ? <Moon size={14} /> : <Sun size={14} />}
      {dark ? t("dark", "Dark") : t("light", "Light")}
    </button>
  );
}

/** User dropdown */
function UserMenu(props: { me?: Me; tenant?: TenantHdr | null }) {
  const { me, tenant } = props;
  const [open, setOpen] = React.useState(false);
  const { t, lang, setLang } = useI18n("common");
  const { dark, toggleDark } = useTheme();
  const logoutNow = useLogoutAction();

  const name =
    (me?.first_name && me?.last_name ? `${me.first_name} ${me.last_name}` : me?.first_name) ||
    me?.username ||
    me?.email ||
    t("user", "User");
  const initials = (me?.first_name || me?.username || me?.email || "?").slice(0, 1).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="inline-flex h-8 items-center gap-2 rounded-md border bg-white dark:bg-[#151821] dark:border-gray-800 px-2 text-sm"
        aria-haspopup="menu"
        aria-expanded={open}
        style={{ borderColor: "var(--color-primary,#4f46e5)" }}
      >
        {me?.avatar_url ? (
          <img src={me.avatar_url} alt="avatar" className="h-6 w-6 rounded-full object-cover" />
        ) : (
          <div
            className="h-6 w-6 rounded-full grid place-items-center text-xs text-white"
            style={{ background: "var(--color-primary,#4f46e5)" }}
          >
            {initials}
          </div>
        )}
        <span className="hidden sm:inline-block max-w-[160px] truncate">{name}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-[260px] rounded-md border bg-white dark:bg-[#0f1115] dark:border-gray-800 shadow z-40"
          onMouseLeave={() => setOpen(false)}
        >
          <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200 dark:border-gray-800">
            {tenant?.logo_url || tenant?.logo ? (
              <img src={(tenant.logo_url || tenant.logo) as string} alt="logo" className="h-6 w-6 rounded object-cover" />
            ) : (
              <div className="h-6 w-6 rounded bg-[var(--color-primary,#4f46e5)]" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{tenant?.name ?? "—"}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{me?.email}</div>
            </div>
          </div>

          <div className="px-3 py-2 flex items-center justify-between gap-2 md:hidden">
            <div className="inline-flex items-center rounded border bg-white dark:bg-[#151821] dark:border-gray-800 text-[12px]">
              <button
                className={["px-2 py-1", lang === "en" && "bg-gray-100 dark:bg-white/10 font-medium"].filter(Boolean).join(" ")}
                onClick={() => setLang("en")}
                type="button"
              >
                EN
              </button>
              <button
                className={["px-2 py-1 border-l dark:border-gray-800", lang === "sw" && "bg-gray-100 dark:bg-white/10 font-medium"]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => setLang("sw")}
                type="button"
              >
                SW
              </button>
            </div>
            <button
              type="button"
              onClick={toggleDark}
              className="inline-flex items-center gap-1 rounded-md border bg-white dark:bg-[#151821] dark:border-gray-800 px-2 py-1 text-[12px]"
            >
              {dark ? <Moon size={14} /> : <Sun size={14} />}
              {dark ? "Dark" : "Light"}
            </button>
          </div>

          <div className="px-3 pb-2 text-sm">
            <a href="/account/profile" className="block px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-white/5">
              {t("my_profile", "My Profile")}
            </a>
            <a href="/account/password" className="block px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-white/5">
              {t("change_password", "Change Password")}
            </a>
            <button
              onClick={() => {
                setOpen(false);
                void logoutNow();
              }}
              className="w-full text-left block px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-white/5"
            >
              {t("logout", "Logout")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** CircleLogo — duara jeupe, maandishi ya primary */
function CircleLogo({ tenant, size = 112 }: { tenant?: TenantHdr | null; size?: number }) {
  const src = (tenant?.logo_url || tenant?.logo) ?? null;
  const text = (tenant?.name || "LOGO").toUpperCase();

  const boxRef = React.useRef<HTMLDivElement>(null);
  const textRef = React.useRef<HTMLSpanElement>(null);
  const [scale, setScale] = React.useState(1);

  React.useLayoutEffect(() => {
    if (src) return;
    const box = boxRef.current;
    const label = textRef.current;
    if (!box || !label) return;
    const pad = 12;
    const availW = box.clientWidth - pad * 2;
    const availH = box.clientHeight - pad * 2;
    label.style.transform = "scale(1)";
    const textW = label.scrollWidth;
    const textH = label.scrollHeight;
    const s = Math.min(availW / textW, availH / textH, 1);
    setScale(s);
  }, [src, text]);

  return (
    <div
      ref={boxRef}
      className="rounded-full grid place-items-center shadow-sm overflow-hidden"
      style={{ width: size, height: size, background: "#ffffff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)" }}
      aria-label="Tenant logo"
    >
      {src ? (
        <img src={src} alt="logo" className="max-h-[88%] max-w-[88%] object-contain" draggable={false} />
      ) : (
        <span
          ref={textRef}
          className="font-semibold leading-none whitespace-nowrap"
          style={{ transform: `scale(${scale})`, transformOrigin: "center", color: "var(--color-primary,#4f46e5)" }}
        >
          {text}
        </span>
      )}
    </div>
  );
}

/** CSS ya scrollbar ya sidebar (thin + secondary color) */
const SCROLLBAR_CSS = `
  .sidebar-scroll {
    scrollbar-width: thin;                 /* Firefox */
    scrollbar-color: var(--color-secondary,#06b6d4) transparent; /* thumb | track */
  }
  .sidebar-scroll::-webkit-scrollbar {
    width: 6px; height: 6px;               /* Chrome/Edge/Safari */
  }
  .sidebar-scroll::-webkit-scrollbar-track {
    background: transparent;
  }
  .sidebar-scroll::-webkit-scrollbar-thumb {
    background: var(--color-secondary,#06b6d4);
    border-radius: 9999px;
  }
  .sidebar-scroll::-webkit-scrollbar-thumb:hover {
    filter: brightness(0.95);
  }
`;

export default function AppShell() {
  const [open, setOpen] = React.useState(false);
  const { setPermissions } = usePermissions();
  const activeTenantId = getActiveTenantId();

  const meQ = useQuery<Me>({
    queryKey: ["me"],
    queryFn: async () => (await api.get<Me>("/api/v1/auth/me")).data,
    staleTime: 60_000,
  });

  const myTenantQ = useQuery<TenantHdr>({
    queryKey: ["tenant-me"],
    queryFn: async () => (await api.get<TenantHdr>("/api/v1/tenants/me/")).data,
    staleTime: 60_000,
  });

  const myTenant = myTenantQ.data ?? null;
  const shouldFetchExplicit = Boolean(activeTenantId && myTenant?.id && activeTenantId !== myTenant.id);
  const explicitTenantQ = useQuery<TenantHdr>({
    queryKey: ["tenant-header", activeTenantId],
    enabled: shouldFetchExplicit,
    queryFn: async () => (await api.get<TenantHdr>(`/api/v1/tenants/${activeTenantId}/`)).data,
    retry: false,
    staleTime: 60_000,
  });

  const tenant: TenantHdr | null = explicitTenantQ.data ?? myTenant ?? null;

  // Seed theme & title
  React.useEffect(() => {
    applyTenantTheme(tenant || undefined);
    document.title = tenant?.name ? `${tenant.name} · LMS` : "LMS";
  }, [tenant]);

  // Seed permissions + active tenant, with comparison to avoid loops
  React.useEffect(() => {
    const me = meQ.data;
    if (!me) return;

    const raw = Array.isArray(me.effective_permissions)
      ? me.effective_permissions
      : Array.isArray(me.permissions)
      ? me.permissions
      : [];

    const admin = isTenantAdmin(me.role) || me.is_superuser === true;
    const finalPerms = Array.from(new Set(admin ? ["*", ...raw] : raw));

    // prevent re-render loop
    setPermissions((prev) => {
      const a = prev.join("|");
      const b = finalPerms.join("|");
      return a === b ? prev : finalPerms;
    });

    const t = me.tenant;
    const tId = typeof t === "string" ? t : t?.id ? String(t.id) : null;
    if (tId) {
      const cur = getActiveTenantId();
      if (!cur || cur !== tId) {
        try {
          setActiveTenantId(tId);
        } catch {
          /* ignore */
        }
      }
    }
  }, [meQ.data, setPermissions]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0b0e] text-slate-900 dark:text-slate-200">
      {/* ⬇️ Styles zetu za scrollbar (thin + secondary color) */}
      <style id="sidebar-scrollbar-styles">{SCROLLBAR_CSS}</style>

      <GlobalLoaderBar />

      {/* SIDEBAR — juu ya header ili isizuiliwe */}
      <aside
        className={[
          "fixed inset-y-0 left-0 w-64 border-r transition-transform flex flex-col text-white",
          "isolate z-[200] pointer-events-auto",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        ].join(" ")}
        style={{ background: "var(--color-primary,#4f46e5)", borderColor: "rgba(255,255,255,0.15)" }}
      >
        <div className="h-36 flex items-center justify-center">
          <CircleLogo tenant={tenant} />
        </div>
        <div className="h-px mx-3" style={{ background: "rgba(255,255,255,0.18)" }} />
        {/* ⬇️ Hapa ndipo tunaweka class ya scrollbar */}
        <div className="flex-1 overflow-y-auto pt-1 pb-2 sidebar-scroll">
          <Sidebar onNavigate={() => setOpen(false)} />
        </div>
      </aside>

      {/* Backdrop (mobile) */}
      {open && <div className="fixed inset-0 bg-black/30 md:hidden z-[190]" onClick={() => setOpen(false)} aria-hidden />}

      {/* MAIN */}
      <main className="md:pl-64 min-h-screen relative z-0">
        {/* Header iko chini ya sidebar */}
        <header className="sticky top-0 z-[30] h-14 bg-white/95 dark:bg-[#0f1115] backdrop-blur border-b border-gray-200 dark:border-gray-800 px-3 sm:px-6 flex items-center justify-between gap-2">
          <button
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border bg-white/95 dark:bg-[#151821] dark:border-gray-800 shadow"
            aria-label="Toggle menu"
            onClick={() => setOpen((s) => !s)}
            style={{ borderColor: "var(--color-primary,#4f46e5)" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <div className="min-w-0 truncate font-semibold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
            {tenant?.name ?? ""}
          </div>
          <div className="flex items-center gap-2">
            <LangButtonsDesktop />
            <ThemeToggleDesktop />
            <UserMenu me={meQ.data} tenant={tenant} />
          </div>
        </header>

        <div className="p-3 sm:p-6">
          <Outlet />
        </div>

        <Footer />
      </main>
    </div>
  );
}
