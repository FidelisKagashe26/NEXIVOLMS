import api from "@/lib/axios";
import { isLoggedIn } from "@/lib/auth";

type BrandingResp = {
  primary_color?: string | null;
  secondary_color?: string | null;
  logo?: string | null;
};

type TenantMeBranding = {
  primary_color?: string | null;
  secondary_color?: string | null;
  logo?: string | null;
  logo_url?: string | null;
};

function setVars(primary?: string | null, secondary?: string | null, logo?: string | null) {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", primary || "#4f46e5");
  root.style.setProperty("--color-secondary", secondary || "#0ea5e9");
  if (logo) root.style.setProperty("--tenant-logo-url", `url(${logo})`);
}

export async function applyBranding(): Promise<void> {
  if (!isLoggedIn()) {
    setVars("#4f46e5", "#0ea5e9");
    return;
  }

  // Jaribu /branding/ kisha /branding; kama 404 → fallback kwa /tenants/me/
  const candidates = ["/api/v1/tenants/branding/", "/api/v1/tenants/branding"];

  for (const url of candidates) {
    try {
      const { data } = await api.get<BrandingResp>(url);
      setVars(data?.primary_color, data?.secondary_color, data?.logo || null);
      return;
    } catch (e: any) {
      if (e?.response?.status === 404) {
        // endelea kujaribu candidate inayofuata
      } else {
        // kosa lingine: log tu, endelea na fallback
        console.warn("Branding fetch failed:", e?.message || e);
        break;
      }
    }
  }

  try {
    const { data } = await api.get<TenantMeBranding>("/api/v1/tenants/me/");
    setVars(data?.primary_color, data?.secondary_color, data?.logo_url || data?.logo || null);
  } catch {
    setVars("#4f46e5", "#0ea5e9");
  }
}
