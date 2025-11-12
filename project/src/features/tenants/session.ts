// src/features/tenants/session.ts

const KEY_PRIMARY = "tenantId";
const KEY_ALT = "tenant_id"; 

export function setActiveTenantId(id: string | null) {
  if (id) {
    localStorage.setItem(KEY_PRIMARY, id);
    localStorage.setItem(KEY_ALT, id);
  } else {
    clearActiveTenantId();
  }
}

export function clearActiveTenantId() {
  localStorage.removeItem(KEY_PRIMARY);
  localStorage.removeItem(KEY_ALT);
}

export function getActiveTenantId(): string | null {
  const direct = localStorage.getItem(KEY_PRIMARY) || localStorage.getItem(KEY_ALT);
  if (direct) return direct;
  try {
    const auth = localStorage.getItem("auth_user");
    if (auth) {
      const u = JSON.parse(auth);
      return u?.tenant?.id ?? null;
    }
  } catch {
    // ignore JSON errors
  }
  return null;
}
