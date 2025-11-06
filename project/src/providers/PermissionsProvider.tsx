/* eslint react-refresh/only-export-components: ["warn", { "allowExportNames": ["usePermissions"] }] */

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../lib/axios";

type Ctx = {
  permissions: string[];
  setPermissions: (p: string[]) => void;
  loaded: boolean;
  reset: () => void;
};

type Me = {
  permissions?: string[];
  is_superuser?: boolean;
};

const LS_KEY = "lms.permissions";
const ME_ENDPOINT = "/api/v1/auth/me/";

const PermissionsCtx = createContext<Ctx | undefined>(undefined);

const lc = (arr?: string[] | null) =>
  (arr ?? []).map(s => (typeof s === "string" ? s.toLowerCase() : "")).filter(Boolean);

export default function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const [perms, setPerms] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load cached
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setPerms(lc(JSON.parse(raw)));
    } catch { /* ignore */ }
  }, []);

  // Fetch /me
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<Me>(ME_ENDPOINT);
        const base = lc(res.data?.permissions);
        const full = res.data?.is_superuser ? ["*", ...base] : base;
        setPerms(full);
      } catch {
        // stay with cache
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Persist
  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(perms)); } catch { /* ignore */ }
  }, [perms]);

  const value = useMemo<Ctx>(() => ({
    permissions: perms,
    setPermissions: (p) => setPerms(lc(p)),
    loaded,
    reset: () => setPerms([]),
  }), [perms, loaded]);

  return <PermissionsCtx.Provider value={value}>{children}</PermissionsCtx.Provider>;
}

export function usePermissions(): Ctx {
  const ctx = useContext(PermissionsCtx);
  if (!ctx) throw new Error("usePermissions must be used within <PermissionsProvider>");
  return ctx;
}
