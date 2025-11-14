import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { usePermissions } from "@/providers/PermissionsProvider";
import { useUI } from "@/features/ui";
import { logout as clearAuth } from "@/lib/auth";

export function useLogoutAction() {
  const qc = useQueryClient();
  const nav = useNavigate();
  const { reset } = usePermissions();
  const { showLoader, hideLoader } = useUI();

  return useCallback(async () => {
    showLoader("Signing out…");

    try { await qc.cancelQueries(); } catch {
      //
    }
    try { clearAuth(); } catch {
      //
    }
    try { qc.clear(); } catch {
      //
    }
    try { reset(); } catch {
      //
    }

    try {
      localStorage.removeItem("tenantId");
      localStorage.removeItem("tenant_id");
      sessionStorage.clear();
    } catch {
      //
    }

    try {
      const { default: api } = await import("@/lib/axios");
      const common = api.defaults.headers.common as Record<string, unknown>;
      if ("Authorization" in common) delete common.Authorization;
    } catch {
      //
    }

    nav("/auth/login", { replace: true });
    requestAnimationFrame(() => hideLoader());
  }, [qc, nav, reset, showLoader, hideLoader]);
}
