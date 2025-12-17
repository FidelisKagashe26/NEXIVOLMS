import React, { useMemo, useState } from "react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import type { GroupCreate } from "../types";
import { getActiveTenantId } from "../../tenants/session";
import { useI18n } from "@/i18n/useI18n";

/* theme */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

interface Props {
  initial?: GroupCreate;
  onSubmit(values: GroupCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: GroupCreate = { code: "", name: "", tenant: null };

const GroupForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");
  const activeTenantId = useMemo(() => getActiveTenantId() ?? null, []);
  const [v, setV] = useState<GroupCreate>({
    ...defaults,
    ...(initial ?? {}),
    tenant: (initial?.tenant ?? activeTenantId) as GroupCreate["tenant"],
  });

  const set = <K extends keyof GroupCreate>(k: K, val: GroupCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload: GroupCreate = { ...v, tenant: (v.tenant ?? activeTenantId ?? null) as GroupCreate["tenant"] };
    if (!payload.tenant) {
      alert(t("no_active_tenant") || "No active tenant selected. Please choose a tenant first.");
      return;
    }
    await onSubmit(payload);
  }

  const isTenantFixed = Boolean(activeTenantId);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isTenantFixed && (
        <>
          <input type="hidden" name="tenant" value={activeTenantId ?? ""} />
          <div className="text-xs rounded-md border px-3 py-2 bg-gray-50 dark:bg-[#0f1115] dark:border-gray-700">
            <span className="font-medium">Tenant:</span>{" "}
            <span className="opacity-80">{activeTenantId}</span>
          </div>
        </>
      )}

      {!isTenantFixed && (
        <Input
          label={t("tenant_id") || "Tenant ID (UUID)"}
          value={v.tenant ?? ""}
          onChange={(e) => set("tenant", (e.target.value || null) as GroupCreate["tenant"])}
          required
          className={toneInput}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t("code") || "Code"}
          value={v.code}
          onChange={(e) => set("code", e.target.value)}
          required
          className={toneInput}
        />
        <Input
          label={t("name") || "Name"}
          value={v.name}
          onChange={(e) => set("name", e.target.value)}
          required
          className={toneInput}
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="text-white"
        style={{ background: PRIMARY }}
      >
        {submitting ? (t("saving") || "Saving…") : (t("save") || "Save")}
      </Button>
    </form>
  );
};

export default GroupForm;
