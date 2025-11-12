// src/components/common/TenantPicker.tsx
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { listTenants } from "@/features/tenants/api";
import { getActiveTenantId, setActiveTenantId } from "@/features/tenants/session";

type Props = {
  onChange?: (id: string | null) => void; // ← imeboreshwa: rudisha id
  className?: string;
};

const TenantPicker: React.FC<Props> = ({ onChange, className }) => {
  const [search, setSearch] = React.useState("");
  const active = getActiveTenantId();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["tenants", { page: 1, limit: 100, search }],
    queryFn: () => listTenants({ page: 1, limit: 100, search }),
    staleTime: 10_000,
  });

  if (isLoading) return <span className={className}>Loading tenants…</span>;
  if (isError) return <span className={className}>Failed to load tenants.</span>;

  const tenants = data?.results ?? [];
  if (!tenants.length) return <span className={className}>No tenants</span>;

  return (
    <div className={className || ""}>
      <div className="flex items-center gap-2 mb-2">
        <input
          className="border rounded px-2 py-1 text-sm w-full"
          placeholder="Search tenants…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <select
        className="border rounded px-2 py-1 text-sm w-full"
        value={active ?? ""}
        onChange={(e) => {
          const id = e.target.value || null;
          setActiveTenantId(id);
          onChange?.(id);
        }}
      >
        {!active && <option value="">Select tenant…</option>}
        {tenants.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default TenantPicker;
