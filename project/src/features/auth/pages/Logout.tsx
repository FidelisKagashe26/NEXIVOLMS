import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { logout } from "../../../lib/auth";
import { usePermissions } from "../../../providers/PermissionsProvider";

export default function Logout() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { reset } = usePermissions();

  useEffect(() => {
    // 1) Clear auth/session
    try { logout(); } catch { /* ignore */ }

    // 2) Clear app-level caches & permission memory
    try { qc.clear(); } catch { /* ignore */ }
    try { reset(); } catch { /* ignore */ }

    // 3) Optional: drop any local hints you stored
    try {
      localStorage.removeItem("tenantId");
      localStorage.removeItem("tenant_id");
      // keep user prefs if you want; remove if not:
      // localStorage.removeItem("pref.theme");
      // localStorage.removeItem("pref.primary");
      // localStorage.removeItem("pref.secondary");
      // localStorage.removeItem("pref.lang");
      sessionStorage.clear();
    } catch { /* ignore */ }

    // 4) HARD reload to login (ensures full UI reset)
    // Using replace to avoid a stale history entry
    window.location.replace("/auth/login");
    // Fallback (in case CSP blocks replace)
    nav("/auth/login", { replace: true });
  }, [nav, qc, reset]);

  return <div className="p-6">Signing out…</div>;
}
