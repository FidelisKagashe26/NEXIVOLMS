import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTenant, getMyTenant, updateTenant } from "../../tenants/api";
import { getActiveTenantId } from "../../tenants/session";
import type { TenantDTO, TenantUpdatePayload } from "../../tenants/types";
import TenantPicker from "../../../components/common/TenantPicker";
import { applyTenantTheme } from "../../theme/applyTenantTheme";
import { useI18n } from "@/i18n/useI18n";
import { Button } from "@/components/ui/Button";

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null) {
    const maybe = err as { response?: { status?: number } };
    return maybe.response?.status;
  }
  return undefined;
}

function hasCanEdit(x: unknown): x is { can_edit?: boolean } {
  return !!x && typeof x === "object" && "can_edit" in (x as Record<string, unknown>);
}

export default function CompanyProfile() {
  const { t } = useI18n("common");
  const qc = useQueryClient();
  const activeId = getActiveTenantId();

  // Form state
  const [name, setName] = React.useState("");
  const [senderId, setSenderId] = React.useState("");
  const [primary, setPrimary] = React.useState("#4f46e5");
  const [secondary, setSecondary] = React.useState("#06b6d4");
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);
  const [httpErr, setHttpErr] = React.useState<string | null>(null);

  // Queries
  const byIdQ = useQuery<TenantDTO>({
    queryKey: ["tenant", activeId],
    enabled: Boolean(activeId),
    queryFn: async () => {
      setHttpErr(null);
      return await getTenant(activeId as string);
    },
    retry: false,
  });

  const meQ = useQuery<TenantDTO>({
    queryKey: ["tenant-me"],
    enabled: !activeId,
    queryFn: async () => {
      setHttpErr(null);
      try {
        return await getMyTenant();
      } catch (err: unknown) {
        const st = getHttpStatus(err);
        if (st === 404) {
          return Promise.reject(Object.assign(new Error("No tenant"), { status: 404 }));
        }
        throw err;
      }
    },
    retry: false,
  });

  const data: TenantDTO | undefined = activeId ? byIdQ.data : meQ.data;
  const loading = activeId ? byIdQ.isLoading : meQ.isLoading;
  const loadError: unknown = activeId ? byIdQ.error : meQ.error;

  React.useEffect(() => {
    if (loadError) {
      const st = getHttpStatus(loadError);
      if (st === 403) setHttpErr(t("permission_denied"));
      else if (st && st >= 400) setHttpErr(t("load_failed_generic"));
    }
  }, [loadError, t]);

  React.useEffect(() => {
    if (!data) return;
    setName(data.name ?? "");
    setSenderId(data.sender_id ?? "");
    setPrimary((data.primary_color || "#4f46e5").trim());
    setSecondary((data.secondary_color || "#06b6d4").trim());
    setLogoUrl(data.logo_url || data.logo || null);
    setLogoFile(null);
  }, [data]);

  const mut = useMutation<TenantDTO, unknown, TenantUpdatePayload>({
    mutationFn: (payload) => updateTenant((activeId || data?.id) as string, payload),
    onSuccess: (tnt) => {
      if (activeId) qc.setQueryData(["tenant", activeId], tnt);
      else qc.setQueryData(["tenant-me"], tnt);
      applyTenantTheme(tnt);
    },
  });

  const canEdit = hasCanEdit(data) && Boolean(data.can_edit);

  // Superuser bila tenant: onyesha picker
  if (!activeId && meQ.isError) {
    return (
      <div className="max-w-3xl mx-auto space-y-3">
        <div className="rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm">
          <h1 className="text-lg sm:text-xl font-semibold mb-1">{t("company_profile_title")}</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">{t("pick_tenant_hint")}</p>
        </div>
        <TenantPicker onChange={() => window.location.reload()} />
      </div>
    );
  }

  if (loading) return <div className="text-sm text-gray-500">{t("loading")}</div>;
  if (httpErr) return <div className="rounded-xl border p-4 text-sm text-red-700">{httpErr}</div>;
  if (!data) return <div className="rounded-xl border p-4 text-sm text-red-700">{t("tenant_not_found")}</div>;

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    mut.mutate({
      name,
      sender_id: senderId,
      primary_color: primary,
      secondary_color: secondary,
      logo: logoFile ?? undefined,
    });
  };

  return (
    <div
      className="max-w-4xl mx-auto rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm"
      style={{ borderTop: `3px solid ${primary}` }}
    >
      <header className="mb-4 flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">{t("company_profile_title")}</h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{t("company_profile_sub")}</p>
        </div>
        <div className="text-xs sm:text-sm text-gray-500">
          {t("name")}: <span className="font-medium">{data.name}</span> · {t("code")}: {data.code}
        </div>
      </header>

      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">{t("tenant_name")}</span>
            <input
              className="border rounded px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!canEdit || mut.isPending}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">{t("sender_id")}</span>
            <input
              className="border rounded px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
              type="text"
              maxLength={11}
              value={senderId}
              onChange={(e) => setSenderId(e.target.value)}
              disabled={!canEdit || mut.isPending}
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">{t("primary_color")}</span>
            <input
              className="border rounded px-3 py-2 h-10 bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
              type="color"
              value={primary}
              onChange={(e) => setPrimary(e.target.value)}
              disabled={!canEdit || mut.isPending}
            />
            <span className="text-xs text-gray-500 dark:text-gray-400">{primary}</span>
          </label>

          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">{t("secondary_color")}</span>
            <input
              className="border rounded px-3 py-2 h-10 bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
              type="color"
              value={secondary}
              onChange={(e) => setSecondary(e.target.value)}
              disabled={!canEdit || mut.isPending}
            />
            <span className="text-xs text-gray-500 dark:text-gray-400">{secondary}</span>
          </label>
        </div>

        <div className="grid sm:grid-cols-[1fr_auto] items-end gap-3">
          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">{t("logo")}</span>
            <input
              className="border rounded px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setLogoFile(f);
                setLogoUrl(f ? URL.createObjectURL(f) : (data.logo_url || data.logo || null));
              }}
              disabled={!canEdit || mut.isPending}
            />
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={t("logo_alt")}
                className="h-12 w-auto rounded border mt-2 border-gray-300 dark:border-gray-700"
              />
            ) : (
              <div className="text-xs text-gray-500 mt-2">{t("no_logo")}</div>
            )}
          </label>

          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              className="h-9 px-3 text-sm"
              variant="secondary"
              onClick={() => applyTenantTheme({ ...data, primary_color: primary, secondary_color: secondary })}
              disabled={mut.isPending}
              title={t("preview_theme_title")}
              style={{ borderColor: secondary }}
            >
              {t("preview_theme")}
            </Button>
            <Button
              type="submit"
              className="h-9 px-4 text-sm disabled:opacity-60"
              disabled={!canEdit || mut.isPending}
              style={{ background: primary, borderColor: primary, color: "#fff" }}
            >
              {mut.isPending ? t("saving") : t("save_changes")}
            </Button>
          </div>
        </div>

        {!canEdit && <div className="text-xs text-gray-500">{t("view_only")}</div>}
      </form>
    </div>
  );
}
