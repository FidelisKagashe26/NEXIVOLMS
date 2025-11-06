// src/lib/tenant.ts
import api from "./axios";
import { AxiosHeaders } from "axios";

const KEY = "active_tenant_id";
const HDR = "X-Tenant-ID";

export function getActiveTenantId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setActiveTenantId(id: string | null) {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    // ignore storage errors (private mode/quota)
  }

  // weka header kwenye axios defaults
  const common = api.defaults.headers.common as unknown as AxiosHeaders;
  const canSet = typeof (common as AxiosHeaders).set === "function";
  const canDel = typeof (common as AxiosHeaders).delete === "function";

  if (id) {
    if (canSet) (common as AxiosHeaders).set(HDR, id);
    else (api.defaults.headers.common as unknown as Record<string, unknown>)[HDR] = id;
  } else {
    if (canDel) (common as AxiosHeaders).delete(HDR);
    else delete (api.defaults.headers.common as unknown as Record<string, unknown>)[HDR];
  }
}

// weka header wakati app inaanza
(function initHeader() {
  const id = getActiveTenantId();
  if (!id) return;

  const common = api.defaults.headers.common as unknown as AxiosHeaders;
  const canSet = typeof (common as AxiosHeaders).set === "function";

  if (canSet) (common as AxiosHeaders).set(HDR, id);
  else (api.defaults.headers.common as unknown as Record<string, unknown>)[HDR] = id;
})();
