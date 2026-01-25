// clients/forms/ClientRiskStatusForm.tsx
import React, { useMemo } from "react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import type { ClientCreatePayload, RiskLevel } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { useClientFieldVisibility } from "../utils/useClientFieldVisibility";

type Props = {
  value: ClientCreatePayload;
  onChange(next: ClientCreatePayload): void;
};

const riskOptionsBase: { value: RiskLevel; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

export default function ClientRiskStatusForm({ value, onChange }: Props) {
  const { t } = useI18n("common");
  const { isOn } = useClientFieldVisibility();

  const set = <K extends keyof ClientCreatePayload>(k: K, v: ClientCreatePayload[K]) =>
    onChange({ ...value, [k]: v });

  const riskOptions = useMemo(
    () =>
      riskOptionsBase.map((o) => ({
        ...o,
        label: t(`risk_${String(o.value).toLowerCase()}`) || o.label,
      })),
    [t],
  );

  const onToggleBlacklisted = (checked: boolean) => {
    const next: ClientCreatePayload = { ...value, is_blacklisted: checked };
    if (!checked) {
      next.blacklisted_at = null;
      next.blacklisted_reason = "";
    }
    onChange(next);
  };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("risk_level") && (
          <Select
            label={t("risk_level") || "Risk level"}
            value={value.risk_level}
            onChange={(e) => set("risk_level", e.target.value as RiskLevel)}
            options={riskOptions}
          />
        )}

        {isOn("is_active") && (
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={!!value.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
            />
            {t("active") || "Active"}
          </label>
        )}

        {isOn("is_blacklisted") && (
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={!!value.is_blacklisted}
              onChange={(e) => onToggleBlacklisted(e.target.checked)}
            />
            {t("is_blacklisted") || "Blacklisted"}
          </label>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("risk_reason") && (
          <Input
            label={t("risk_reason") || "Risk reason"}
            value={value.risk_reason ?? ""}
            onChange={(e) => set("risk_reason", e.target.value)}
          />
        )}

        {isOn("blacklisted_at") && (
          <Input
            label={t("blacklisted_at") || "Blacklisted at"}
            type="datetime-local"
            value={(value.blacklisted_at ?? "") as string}
            onChange={(e) => set("blacklisted_at", (e.target.value || null) as string | null)}
            disabled={!value.is_blacklisted}
          />
        )}

        {isOn("blacklisted_reason") && (
          <Input
            label={t("blacklisted_reason") || "Blacklist reason"}
            value={value.blacklisted_reason ?? ""}
            onChange={(e) => set("blacklisted_reason", e.target.value)}
            disabled={!value.is_blacklisted}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("notes") && (
          <Input
            label={t("notes") || "Notes"}
            value={value.notes ?? ""}
            onChange={(e) => set("notes", e.target.value)}
          />
        )}
      </div>
    </div>
  );
}
