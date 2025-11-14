/* eslint react-refresh/only-export-components: ["warn", { "allowExportNames": ["usePermissions"] }] */

import React, { createContext, useContext, useMemo, useState, useEffect } from "react";

type Ctx = {
  permissions: string[];
  setPermissions: React.Dispatch<React.SetStateAction<string[]>>;
  loaded: boolean;
  reset: () => void;
};

const PermissionsCtx = createContext<Ctx | undefined>(undefined);
const LS_KEY = "lms.permissions";

// normalize → lowercase & non-empty only
const lc = (arr?: string[] | null) =>
  (arr ?? []).map((s) => (typeof s === "string" ? s.toLowerCase() : "")).filter(Boolean);

export default function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const [perms, setPerms] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return lc(raw ? JSON.parse(raw) : []);
    } catch {
      return [];
    }
  });

  // Hapa loaded ni true mara moja; chanzo cha kweli ni AppShell
  const [loaded] = useState<boolean>(true);

  // persist cache
  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(perms)); } catch {
      //
    }
  }, [perms]);

  const value = useMemo<Ctx>(
    () => ({
      permissions: perms,
      setPermissions: setPerms,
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
