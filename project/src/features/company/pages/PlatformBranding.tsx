// src/features/company/pages/PlatformBranding.tsx
import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "../../../lib/axios";
import { applyTenantTheme } from "../../theme/applyTenantTheme";

type PlatformDTO = {
  id: string;
  name: string;
  primary_color?: string | null;
  secondary_color?: string | null;
  logo?: string | null;
  logo_url?: string | null;
};

export default function PlatformBranding() {
  const q = useQuery({
    queryKey: ["platform"],
    queryFn: async () => (await api.get<PlatformDTO>("/api/v1/tenants/platform/")).data,
  });

  const [primary, setPrimary] = React.useState("#4f46e5");
  const [secondary, setSecondary] = React.useState("#06b6d4");
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!q.data) return;
    setPrimary(q.data.primary_color || "#4f46e5");
    setSecondary(q.data.secondary_color || "#06b6d4");
    setLogoUrl(q.data.logo_url || q.data.logo || null);
  }, [q.data?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const mut = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("primary_color", primary);
      fd.append("secondary_color", secondary);
      if (logoFile) fd.append("logo", logoFile);
      return (await api.patch<PlatformDTO>("/api/v1/tenants/platform/", fd)).data;
    },
    onSuccess: (t) => applyTenantTheme(t),
  });

  if (q.isLoading) return <div>Loading…</div>;
  if (q.error) return <div className="text-sm text-red-600">Failed to load.</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-lg sm:text-xl font-semibold">Platform Branding</h1>
      <div className="grid sm:grid-cols-2 gap-3 bg-white dark:bg-[#0f1115] border border-gray-200 dark:border-gray-800 p-4 rounded-lg">
        <label className="grid gap-1">
          <span className="text-xs sm:text-sm">Primary Color</span>
          <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="h-10 border rounded" />
        </label>
        <label className="grid gap-1">
          <span className="text-xs sm:text-sm">Secondary Color</span>
          <input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} className="h-10 border rounded" />
        </label>
        <label className="grid gap-1 sm:col-span-2">
          <span className="text-xs sm:text-sm">Logo</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setLogoFile(f);
              setLogoUrl(f ? URL.createObjectURL(f) : (q.data?.logo_url || q.data?.logo || null));
            }}
          />
          {logoUrl && <img src={logoUrl} alt="Logo" className="h-12 w-auto rounded border mt-2" />}
        </label>
        <div className="sm:col-span-2 flex gap-2 justify-end">
          <button
            type="button"
            className="rounded border px-3 py-2 text-sm"
            onClick={() => applyTenantTheme({ ...q.data!, primary_color: primary, secondary_color: secondary })}
          >
            Preview Theme
          </button>
          <button
            type="button"
            className="btn-primary rounded px-4 py-2 text-sm"
            onClick={() => mut.mutate()}
            disabled={mut.isPending}
          >
            {mut.isPending ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
