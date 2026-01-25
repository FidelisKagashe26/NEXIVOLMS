// clients/forms/ClientHouseholdForm.tsx
import React, { useMemo } from "react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import type { ClientCreatePayload, MaritalStatus } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { useClientFieldVisibility } from "../utils/useClientFieldVisibility";

type Props = {
  value: ClientCreatePayload;
  onChange(next: ClientCreatePayload): void;
};

const maritalOptionsBase: { value: "" | MaritalStatus; label: string }[] = [
  { value: "", label: "—" },
  { value: "SINGLE", label: "Single" },
  { value: "MARRIED", label: "Married" },
  { value: "DIVORCED", label: "Divorced" },
  { value: "WIDOWED", label: "Widowed" },
  { value: "OTHER", label: "Other" },
];

export default function ClientHouseholdForm({ value, onChange }: Props) {
  const { t } = useI18n("common");
  const { isOn, isRequired } = useClientFieldVisibility();

  const set = <K extends keyof ClientCreatePayload>(k: K, v: ClientCreatePayload[K]) =>
    onChange({ ...value, [k]: v });

  const maritalOptions = useMemo(
    () =>
      maritalOptionsBase.map((o) => ({
        ...o,
        label: o.value ? t(`marital_${String(o.value).toLowerCase()}`) || o.label : "—",
      })),
    [t],
  );

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("marital_status") && (
          <Select
            label={t("marital_status") || "Marital status"}
            value={value.marital_status ?? ""}
            onChange={(e) => set("marital_status", (e.target.value || null) as MaritalStatus | null)}
            options={maritalOptions}
            required={isRequired("marital_status")}
          />
        )}

        {isOn("dependants_count") && (
          <Input
            label={t("dependants_count") || "Dependants"}
            type="number"
            value={String(value.dependants_count ?? 0)}
            onChange={(e) => set("dependants_count", e.target.value ? Number(e.target.value) : 0)}
            required={isRequired("dependants_count")}
          />
        )}

        {isOn("household_size") && (
          <Input
            label={t("household_size") || "Household size"}
            type="number"
            value={String(value.household_size ?? 0)}
            onChange={(e) => set("household_size", e.target.value ? Number(e.target.value) : 0)}
            required={isRequired("household_size")}
          />
        )}
      </div>

      {isOn("is_home_owned") && (
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={!!value.is_home_owned}
            onChange={(e) => set("is_home_owned", e.target.checked)}
          />
          {t("is_home_owned") || "Home owned"}
        </label>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("emergency_contact_name") && (
          <Input
            label={t("emergency_contact_name") || "Emergency contact name"}
            value={value.emergency_contact_name ?? ""}
            onChange={(e) => set("emergency_contact_name", e.target.value)}
            required={isRequired("emergency_contact_name")}
          />
        )}

        {isOn("emergency_contact_phone") && (
          <Input
            label={t("emergency_contact_phone") || "Emergency phone"}
            value={value.emergency_contact_phone ?? ""}
            onChange={(e) => set("emergency_contact_phone", e.target.value)}
            required={isRequired("emergency_contact_phone")}
          />
        )}

        {isOn("emergency_contact_relationship") && (
          <Input
            label={t("emergency_contact_relationship") || "Relationship to client"}
            value={value.emergency_contact_relationship ?? ""}
            onChange={(e) => set("emergency_contact_relationship", e.target.value)}
            required={isRequired("emergency_contact_relationship")}
          />
        )}
      </div>
    </div>
  );
}
