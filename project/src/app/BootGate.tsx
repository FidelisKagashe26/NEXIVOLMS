// src/app/BootGate.tsx
import React from "react";
import api from "@/lib/axios";
import { usePermissions } from "@/providers/PermissionsProvider";
import { setActiveTenantId } from "@/features/tenants/session";
import { applyBranding } from "@/features/branding/branding";
import { useUI } from "@/features/ui";
import { isLoggedIn } from "@/lib/auth";

type MeResponse = {
  permissions?: string[];
  role?: string | null;
  tenant?: string | { id?: string } | null;
};

function isTenantAdmin(role?: string | null): boolean {
  if (!role) return false;
  const r = role.toLowerCase().replace(/\s+/g, "_");
  return r.includes("tenant_admin") || (r.includes("tenant") && r.includes("admin"));
}

export default function BootGate({ children }: { children: React.ReactNode }) {
  const { setPermissions } = usePermissions();
  const { withLoader } = useUI();

  // Kama hakuna token, hakuna cha kusubiri – ruhusu UI iendelee
  const [ready, setReady] = React.useState<boolean>(() => !isLoggedIn());
  const startedRef = React.useRef(false);

  React.useEffect(() => {
    if (!isLoggedIn() || ready || startedRef.current) return;
    startedRef.current = true;

    void withLoader(async () => {
      try {
        // 1) /me
        const me = await api.get<MeResponse>("/api/v1/auth/me");
        const perms = Array.isArray(me.data?.permissions) ? me.data.permissions! : [];
        const finalPerms = isTenantAdmin(me.data?.role) ? ["*", ...perms] : perms;
        setPermissions(finalPerms);

        // 2) tenant
        const t = me.data?.tenant;
        const tId = typeof t === "string" ? t : (t?.id ? String(t.id) : null);
        if (tId) setActiveTenantId(tId);

        // 3) branding
        await applyBranding();

        // 4) acha providers wapate frame 1 ya kusync kabla ya kuendelea
        await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      } catch {
        // tukishindwa pia endelea – route guards zitalinda
      } finally {
        setReady(true);
      }
    }, "Loading…");
  }, [ready, setPermissions, withLoader]);

  if (!ready) return null;
  return <>{children}</>;
}
