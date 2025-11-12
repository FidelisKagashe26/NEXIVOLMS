// src/features/company/pages/Profile.tsx
import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTenant, getMyTenant, updateTenant } from "../../tenants/api";
import { getActiveTenantId } from "../../tenants/session";
import type { TenantDTO, TenantUpdatePayload } from "../../tenants/types";
import TenantPicker from "../../../components/common/TenantPicker";
import { applyTenantTheme } from "../../theme/applyTenantTheme";

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null) {
    const maybe = err as { response?: { status?: number } };
    return maybe.response?.status;
  }
  return undefined;
}

// Type guard to safely read optional can_edit without using `any`
function hasCanEdit(x: unknown): x is { can_edit?: boolean } {
  return !!x && typeof x === "object" && "can_edit" in (x as Record<string, unknown>);
}

export default function CompanyProfile() {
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

  // 1) If there is an active tenant id → fetch by id
  const byIdQ = useQuery<TenantDTO>({
    queryKey: ["tenant", activeId],
    enabled: Boolean(activeId),
    queryFn: async () => {
      setHttpErr(null);
      return await getTenant(activeId as string);
    },
    retry: false,
  });

  // 2) Otherwise → fetch my tenant (tenant admin). 404 ⇒ superuser without tenant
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
      if (st === 403) setHttpErr("Huna ruhusa ya kuona/kuhariri tenant hii. / You lack permission to edit this tenant.");
      else if (st && st >= 400) setHttpErr("Imeshindikana kupakua taarifa za tenant. / Failed to load tenant details.");
    }
  }, [loadError]);

  // ✅ Hydrate form from `data` (include the whole `data` in deps to satisfy eslint)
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
    onSuccess: (t) => {
      if (activeId) qc.setQueryData(["tenant", activeId], t);
      else qc.setQueryData(["tenant-me"], t);
      applyTenantTheme(t); // apply colors immediately (works in dark/light)
    },
  });

  const canEdit = hasCanEdit(data) && Boolean(data.can_edit);

  // Superuser without tenant selected: show picker (note: onChange has no args)
  if (!activeId && meQ.isError) {
    return (
      <div className="max-w-3xl mx-auto space-y-3">
        <div className="card card-p">
          <h1 className="text-lg sm:text-xl font-semibold mb-1">Company Profile</h1>
          <p className="text-sm text-gray-600">
            Hakuna tenant iliyo kwenye session. Chagua tenant ili kuihariri. / No active tenant in session. Pick one to manage.
          </p>
        </div>
        <TenantPicker onChange={() => window.location.reload()} />
      </div>
    );
  }

  if (loading) return <div>Loading…</div>;
  if (httpErr) return <div className="card card-p text-sm text-red-700">{httpErr}</div>;
  if (!data) return <div className="card card-p text-sm text-red-700">Tenant not found.</div>;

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
    <div className="max-w-4xl mx-auto">
      <header className="mb-4 flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">Company Profile</h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Dhibiti jina, rangi na nembo (logo) ya kampuni/tenant yako. / Manage your tenant name, colors and logo.
          </p>
        </div>
        <div className="text-xs sm:text-sm text-gray-500">Tenant ID: {data.id}</div>
      </header>

      <form
        onSubmit={onSubmit}
        className="grid gap-4 bg-white dark:bg-[#0f1115] border border-gray-200 dark:border-gray-800 p-4 rounded-lg"
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">Tenant Name / Jina la Kampuni</span>
            <input
              className="border rounded px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!canEdit || mut.isPending}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-xs sm:text-sm">SMS Sender ID</span>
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
            <span className="text-xs sm:text-sm">Primary Color / Rangi Kuu</span>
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
            <span className="text-xs sm:text-sm">Secondary Color / Rangi Nyingine</span>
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
            <span className="text-xs sm:text-sm">Logo</span>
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
              <img src={logoUrl} alt="Logo preview" className="h-12 w-auto rounded border mt-2 border-gray-300 dark:border-gray-700" />
            ) : (
              <div className="text-xs text-gray-500 mt-2">No logo uploaded.</div>
            )}
          </label>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              className="rounded border px-3 py-2 text-sm border-gray-300 dark:border-gray-700"
              onClick={() => applyTenantTheme({ ...data, primary_color: primary, secondary_color: secondary })}
              disabled={mut.isPending}
              title="Preview theme without saving"
            >
              Preview Theme / Onyesha Mwonekano
            </button>
            <button
              type="submit"
              className="btn-primary rounded px-4 py-2 text-sm disabled:opacity-60"
              disabled={!canEdit || mut.isPending}
            >
              {mut.isPending ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>

        {!canEdit && (
          <div className="text-xs text-gray-500">
            View-only. Omba ruhusa ya kuhariri. / You have view-only access.
          </div>
        )}
      </form>
    </div>
  );
}
