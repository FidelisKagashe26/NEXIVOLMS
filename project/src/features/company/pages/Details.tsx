// File: src/features/company/pages/Details.tsx
import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTenant, getMyTenant } from "../../tenants/api";
import { getActiveTenantId } from "../../tenants/session";
import type { TenantDTO } from "../../tenants/types";
import { useI18n } from "@/i18n/useI18n";

/* ========== Utils ========== */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
function safe(v?: string | null, dash = "—") {
  return (typeof v === "string" && v.trim()) ? v : dash;
}

/* ========== Page ========== */
export default function CompanyDetails() {
  const { t } = useI18n("common");
  const activeId = getActiveTenantId();

  const q = useQuery<TenantDTO>({
    queryKey: ["company-details", activeId ?? "me"],
    queryFn: () => (activeId ? getTenant(activeId) : getMyTenant()),
  });

  const palette = useMemo(
    () => ({
      primary: cssVar("--color-primary", "#4f46e5"),
      secondary: cssVar("--color-secondary", "#06b6d4"),
    }),
    []
  );

  if (q.isPending) return <div className="text-sm text-gray-500">{t("loading")}</div>;
  if (q.error || !q.data) return <div className="text-sm text-red-600">{t("failed_to_load")}</div>;

  const tnt = q.data;

  return (
    <div
      className="rounded-xl border bg-white dark:bg-[#0f1115] p-5 shadow-sm"
      style={{ borderTop: `3px solid ${palette.primary}` }}
    >
      {/* Header */}
      <header className="mb-5 flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">{t("company_details_title")}</h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {t("name")}: <span className="font-medium">{safe(tnt.name)}</span>
            {" · "}
            {t("code")}: <span className="font-medium">{safe(tnt.code)}</span>
          </p>
        </div>
      </header>

      {/* Content grid */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Left: Details list */}
        <section className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <KV label={t("name")} value={safe(tnt.name)} />
            <KV label={t("code")} value={safe(tnt.code)} />
            <KV label={t("sender_id")} value={safe(tnt.sender_id)} />
            <ColorKV label={t("primary_color")} color={tnt.primary_color} />
            <ColorKV label={t("secondary_color")} color={tnt.secondary_color} />
            <LogoKV label={t("logo")} src={tnt.logo_url || (tnt.logo as string | undefined)} alt={t("logo_alt")} />
          </dl>
        </section>

        {/* Right: Brand preview */}
        <aside className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-4">
          <h2 className="text-sm font-semibold">{t("platform_branding_title")}</h2>
          <div className="space-y-3">
            <PreviewSwatch title={t("primary_color")} value={safe(tnt.primary_color)} />
            <PreviewSwatch title={t("secondary_color")} value={safe(tnt.secondary_color)} />
          </div>
          <div className="pt-2">
            <p className="text-xs text-gray-500 mb-2">{t("logo")}</p>
            {tnt.logo_url || tnt.logo ? (
              <div className="rounded-md border border-gray-200 dark:border-gray-800 bg-white p-2 w-fit">
                <img
                  src={tnt.logo_url || (tnt.logo as string)}
                  alt={t("logo_alt")}
                  className="h-12 w-auto object-contain"
                />
              </div>
            ) : (
              <span className="text-gray-400 text-sm">—</span>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ========== Small components ========== */
function KV({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr]">
      <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="truncate">{value}</dd>
    </div>
  );
}

function ColorKV({ label, color }: { label: string; color?: string | null }) {
  const value = safe(color);
  const show = value !== "—";
  return (
    <div className="grid grid-cols-[140px_1fr] items-center">
      <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="flex items-center gap-2">
        <span className="text-xs text-gray-500">{value}</span>
        {show && (
          <span
            className="inline-block h-4 w-6 rounded border"
            style={{ background: value, borderColor: value }}
            title={value}
            aria-label={value}
          />
        )}
      </dd>
    </div>
  );
}

function LogoKV({ label, src, alt }: { label: string; src?: string; alt: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr] items-center sm:col-span-2">
      <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="flex items-center">
        {src ? (
          <img
            src={src}
            alt={alt}
            className="h-10 w-auto rounded border border-gray-200 dark:border-gray-700 bg-white"
          />
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </dd>
    </div>
  );
}

function PreviewSwatch({ title, value }: { title: string; value: string }) {
  const show = value !== "—";
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="text-xs text-gray-500">
        {title} {show && <span className="ml-1 text-[11px] text-gray-400">{value}</span>}
      </div>
      {show ? (
        <span
          className="inline-block h-4 w-8 rounded border border-gray-200 dark:border-gray-700"
          style={{ background: value, borderColor: value }}
          aria-label={value}
          title={value}
        />
      ) : (
        <span className="text-gray-400 text-sm">—</span>
      )}
    </div>
  );
}
