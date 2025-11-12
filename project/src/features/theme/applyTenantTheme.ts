type MaybeTenant = {
  primary_color?: string | null;
  secondary_color?: string | null;
  name?: string | null;
} | null | undefined;

export function applyTenantTheme(tenant: MaybeTenant) {
  const root = document.documentElement;
  const primary = tenant?.primary_color?.trim() || "#4f46e5";
  const secondary = tenant?.secondary_color?.trim() || "#06b6d4";
  root.style.setProperty("--color-primary", primary);
  root.style.setProperty("--color-secondary", secondary);

  let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = primary;
}
