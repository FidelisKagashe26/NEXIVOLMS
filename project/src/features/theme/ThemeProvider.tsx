// src/features/theme/ThemeProvider.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getTenant, getMeOrPlatform } from "../tenants/api"; // ← tumia helper mpya
import { getActiveTenantId } from "../tenants/session";
import type { TenantDTO } from "../tenants/types";

type ThemeState = {
  dark: boolean;
  setDark: (v: boolean) => void;
  toggleDark: () => void;
  primary: string;
  secondary: string;
  setColors: (p: { primary?: string; secondary?: string }) => void;
  apply: (p: { primary?: string; secondary?: string; dark?: boolean }) => void;
  reloadFromBackend: () => Promise<void>;
};

const ThemeCtx = createContext<ThemeState | null>(null);

const LS_KEY_DARK = "prefers-dark";
const LS_KEY_DARK_LOCKED = "prefers-dark-locked";
const LS_KEY_THEME = "app_theme_v1";

function setCSSVars({ primary, secondary }: { primary?: string; secondary?: string }) {
  const root = document.documentElement;
  if (primary) root.style.setProperty("--color-primary", primary);
  if (secondary) root.style.setProperty("--color-secondary", secondary);
}
function setDarkClass(on: boolean) {
  document.documentElement.classList.toggle("dark", on);
}

function readStoredTheme(): { primary: string; secondary: string } | null {
  try {
    const raw = localStorage.getItem(LS_KEY_THEME);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { primary?: string; secondary?: string };
    const primary = (parsed.primary || "").trim() || "#4f46e5";
    const secondary = (parsed.secondary || "").trim() || "#0ea5e9";
    return { primary, secondary };
  } catch {
    return null;
  }
}
function writeStoredTheme(p: { primary?: string; secondary?: string }) {
  try {
    const payload = {
      primary: p.primary ?? "#4f46e5",
      secondary: p.secondary ?? "#0ea5e9",
    };
    localStorage.setItem(LS_KEY_THEME, JSON.stringify(payload));
  } catch { /* ignore */ }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dark, setDarkState] = useState<boolean>(() => {
    try {
      const locked = localStorage.getItem(LS_KEY_DARK_LOCKED) === "1";
      const stored = localStorage.getItem(LS_KEY_DARK);
      if (locked && (stored === "true" || stored === "false")) return stored === "true";
    } catch { /* ignore */ }
    return typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const initialColors = readStoredTheme() || { primary: "#4f46e5", secondary: "#0ea5e9" };
  const [primary, setPrimary] = useState(initialColors.primary);
  const [secondary, setSecondary] = useState(initialColors.secondary);

  // Reflect dark mode & persist choice
  useEffect(() => {
    setDarkClass(dark);
    try { localStorage.setItem(LS_KEY_DARK, String(dark)); } catch { /* ignore */ }
  }, [dark]);

  // Reflect & persist colors
  useEffect(() => {
    setCSSVars({ primary, secondary });
    writeStoredTheme({ primary, secondary });
  }, [primary, secondary]);

  // Track system changes unless user locked it
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const locked = localStorage.getItem(LS_KEY_DARK_LOCKED) === "1";
    if (locked) return;
    const handler = (e: MediaQueryListEvent) => setDarkState(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  const reloadFromBackend = async () => {
    // Load from active tenant; la sivyo chukua /me au fallback /platform (superuser)
    const tId = getActiveTenantId();
    try {
      let t: TenantDTO | null = null;
      if (tId) {
        t = await getTenant(tId);
      } else {
        t = await getMeOrPlatform();
      }
      if (t?.primary_color) setPrimary(t.primary_color);
      if (t?.secondary_color) setSecondary(t.secondary_color);
      // Persist immediately so colors stick even after logout
      writeStoredTheme({ primary: t?.primary_color, secondary: t?.secondary_color });
    } catch {
      // keep existing theme if backend fails
    }
  };

  // On mount: ensure CSS vars match & try fresh branding from backend
  useEffect(() => { setCSSVars({ primary, secondary }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void reloadFromBackend(); }, []);

  const value = useMemo<ThemeState>(() => ({
    dark,
    setDark: (v) => {
      try { localStorage.setItem(LS_KEY_DARK_LOCKED, "1"); } catch { /* ignore */ }
      setDarkState(v);
    },
    toggleDark: () => {
      try { localStorage.setItem(LS_KEY_DARK_LOCKED, "1"); } catch { /* ignore */ }
      setDarkState((s) => !s);
    },
    primary,
    secondary,
    setColors: ({ primary, secondary }) => {
      if (primary) setPrimary(primary);
      if (secondary) setSecondary(secondary);
      if (primary || secondary) writeStoredTheme({ primary, secondary });
    },
    apply: ({ primary, secondary, dark }) => {
      if (primary) setPrimary(primary);
      if (secondary) setSecondary(secondary);
      if (typeof dark === "boolean") {
        try { localStorage.setItem(LS_KEY_DARK_LOCKED, "1"); } catch { /* ignore */ }
        setDarkState(dark);
      }
      writeStoredTheme({ primary, secondary });
    },
    reloadFromBackend,
  }), [dark, primary, secondary]);

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
