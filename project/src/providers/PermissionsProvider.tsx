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
  effective_permissions?: string[];
  is_superuser?: boolean;
};

const LS_KEY = "lms.permissions";
const ME_ENDPOINT = "/api/v1/auth/me";

const PermissionsCtx = createContext<Ctx | undefined>(undefined);

// normalize → lowercase & non-empty only
const lc = (arr?: string[] | null) =>
  (arr ?? []).map((s) => (typeof s === "string" ? s.toLowerCase() : "")).filter(Boolean);

// prefer effective_permissions if present
const pickPerms = (me?: Me | null): string[] =>
  lc(me?.effective_permissions ?? me?.permissions ?? []);

export default function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const [perms, setPerms] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // 1) load cached (best-effort)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setPerms(lc(JSON.parse(raw)));
    } catch {
      // ignore
    }
  }, []);

  // 2) fetch /me (best-effort)
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<Me>(ME_ENDPOINT);
        const base = pickPerms(res.data);
        const full = res.data?.is_superuser ? ["*", ...base] : base;
        setPerms(full);
      } catch {
        // keep cached if any
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // 3) persist cache
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(perms));
    } catch {
      // ignore
    }
  }, [perms]);

  const value = useMemo<Ctx>(
    () => ({
      permissions: perms,
      setPermissions: (p) => setPerms(lc(p)),
      loaded,
      reset: () => setPerms([]),
    }),
    [perms, loaded]
  );

  return <PermissionsCtx.Provider value={value}>{children}</PermissionsCtx.Provider>;
}

export function usePermissions(): Ctx {
  const ctx = useContext(PermissionsCtx);
  if (!ctx) throw new Error("usePermissions must be used within <PermissionsProvider>");
  return ctx;
}
