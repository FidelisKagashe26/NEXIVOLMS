// src/features/groups/components/GroupForm.tsx
import React, { useMemo, useState } from "react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import type { GroupCreate } from "../types";
import { getActiveTenantId } from "../../tenants/session";

interface Props {
  initial?: GroupCreate;
  onSubmit(values: GroupCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: GroupCreate = { code: "", name: "", tenant: null };

const GroupForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  // Read the currently active tenant from session (Tenant Admin should have this)
  const activeTenantId = useMemo(() => getActiveTenantId() ?? null, []);
  const [v, setV] = useState<GroupCreate>({
    ...defaults,
    ...(initial ?? {}),
    // Prefer initial.tenant if provided; otherwise inject active tenant
    tenant: (initial?.tenant ?? activeTenantId) as GroupCreate["tenant"],
  });

  const set = <K extends keyof GroupCreate>(k: K, val: GroupCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Ensure tenant is filled at submit time as a final safeguard
    const payload: GroupCreate = {
      ...v,
      tenant: (v.tenant ?? activeTenantId ?? null) as GroupCreate["tenant"],
    };

    // If your API requires tenant (UUID) strictly, guard here:
    if (!payload.tenant) {
      // You can swap this with your toast system
      alert("No active tenant selected. Please choose a tenant first.");
      return;
    }

    await onSubmit(payload);
  };

  const isTenantFixed = Boolean(activeTenantId); // Tenant Admin path

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Show which tenant will be used when it's fixed (Tenant Admin) */}
      {isTenantFixed && (
        <>
          {/* Hidden input so devtools/forms also carry tenant */}
          <input type="hidden" name="tenant" value={activeTenantId ?? ""} />
          <div className="text-xs rounded-md border px-3 py-2 bg-gray-50">
            <span className="font-medium">Tenant:</span>{" "}
            <span className="opacity-80">{activeTenantId}</span>
          </div>
        </>
      )}

      {/* If no active tenant (e.g., Superadmin without selection), allow manual entry */}
      {!isTenantFixed && (
        <Input
          label="Tenant ID (UUID)"
          value={v.tenant ?? ""}
          onChange={(e) => set("tenant", (e.target.value || null) as GroupCreate["tenant"])}
          required
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Code"
          value={v.code}
          onChange={(e) => set("code", e.target.value)}
          required
        />
        <Input
          label="Name"
          value={v.name}
          onChange={(e) => set("name", e.target.value)}
          required
        />
      </div>

      <Button type="submit" disabled={submitting}>
        {submitting ? "Saving…" : "Save"}
      </Button>
    </form>
  );
};

export default GroupForm;
