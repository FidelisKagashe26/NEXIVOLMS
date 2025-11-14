import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { applyTenantTheme } from "../../theme/applyTenantTheme";
import { useI18n } from "@/i18n/useI18n";
import { Button } from "@/components/ui/Button";

type PlatformDTO = {
  id: string;
  name: string;
  primary_color?: string | null;
  secondary_color?: string | null;
  logo?: string | null;
  logo_url?: string | null;
};

export default function PlatformBranding() {
  const { t } = useI18n("common");

  const q = useQuery({
    queryKey: ["platform"],
    queryFn: async () => (await api.get<PlatformDTO>("/api/v1/tenants/platform/")).data,
  });

  const [primary, setPrimary] = React.useState("#4f46e5");
  const [secondary, setSecondary] = React.useState("#06b6d4");
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (logoUrl?.startsWith("blob:")) URL.revokeObjectURL(logoUrl);
    };
  }, [logoUrl]);

  React.useEffect(() => {
    if (!q.data) return;
    setPrimary(q.data.primary_color || "#4f46e5");
    setSecondary(q.data.secondary_color || "#06b6d4");
    setLogoUrl(q.data.logo_url || q.data.logo || null);
  }, [q.data]);

  const mut = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("primary_color", primary);
      fd.append("secondary_color", secondary);
      if (logoFile) fd.append("logo", logoFile);
      return (await api.patch<PlatformDTO>("/api/v1/tenants/platform/", fd)).data;
    },
    onSuccess: (tnt) => applyTenantTheme(tnt),
  });

  if (q.isLoading) return <div className="text-sm text-gray-500">{t("loading")}</div>;
  if (q.error) return <div className="text-sm text-red-600">{t("failed_to_load")}</div>;

  return (
    <div
      className="max-w-3xl mx-auto space-y-4 rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm"
      style={{ borderTop: `3px solid ${primary}` }}
    >
      <header className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">{t("platform_branding_title")}</h1>
          {q.data?.name && (
            <p className="text-xs text-gray-500">
              {t("name")}: <span className="font-medium">{q.data.name}</span>
            </p>
          )}
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="grid gap-1">
          <span className="text-xs sm:text-sm">{t("primary_color")}</span>
          <input
            aria-label={t("primary_color")}
            type="color"
            value={primary}
            onChange={(e) => setPrimary(e.target.value)}
            className="h-10 border rounded bg-transparent"
          />
          <span className="text-xs text-gray-500">{primary}</span>
        </label>

        <label className="grid gap-1">
          <span className="text-xs sm:text-sm">{t("secondary_color")}</span>
          <input
            aria-label={t("secondary_color")}
            type="color"
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
            className="h-10 border rounded bg-transparent"
          />
          <span className="text-xs text-gray-500">{secondary}</span>
        </label>

        <label className="grid gap-1 sm:col-span-2">
          <span className="text-xs sm:text-sm">{t("logo")}</span>
          <input
            aria-label={t("logo")}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setLogoFile(f);
              setLogoUrl(f ? URL.createObjectURL(f) : (q.data?.logo_url || q.data?.logo || null));
            }}
            className="text-sm"
          />
          {logoUrl && <img src={logoUrl} alt={t("logo_alt")} className="h-12 w-auto rounded border mt-2" />}
        </label>
      </div>

      <div className="flex gap-2 justify-end">
        <Button
          type="button"
          className="h-9 px-3 text-sm"
          variant="secondary"
          onClick={() => applyTenantTheme({ ...q.data!, primary_color: primary, secondary_color: secondary })}
          title={t("preview_theme_title")}
          style={{ borderColor: secondary }}
        >
          {t("preview_theme")}
        </Button>
        <Button
          type="button"
          className="h-9 px-4 text-sm"
          onClick={() => mut.mutate()}
          disabled={mut.isPending}
          style={{ background: primary, borderColor: primary, color: "#fff" }}
        >
          {mut.isPending ? t("saving") : t("save_changes")}
        </Button>
      </div>
    </div>
  );
}
