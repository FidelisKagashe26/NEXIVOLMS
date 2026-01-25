// clients/forms/ClientEmploymentBusinessForm.tsx
import React, { useMemo } from "react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import type { ClientCreatePayload, EmploymentType } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { useClientFieldVisibility } from "../utils/useClientFieldVisibility";

type Props = {
  value: ClientCreatePayload;
  onChange(next: ClientCreatePayload): void;
};

const employmentOptionsBase: { value: "" | EmploymentType; label: string }[] = [
  { value: "", label: "—" },
  { value: "EMPLOYED", label: "Employed" },
  { value: "SELF_EMPLOYED", label: "Self employed" },
  { value: "UNEMPLOYED", label: "Unemployed" },
  { value: "STUDENT", label: "Student" },
  { value: "RETIRED", label: "Retired" },
];

export default function ClientEmploymentBusinessForm({ value, onChange }: Props) {
  const { t } = useI18n("common");
  const { isOn, isRequired } = useClientFieldVisibility();

  const set = <K extends keyof ClientCreatePayload>(k: K, v: ClientCreatePayload[K]) =>
    onChange({ ...value, [k]: v });

  const employmentOptions = useMemo(
    () =>
      employmentOptionsBase.map((o) => ({
        ...o,
        label: o.value ? t(`employment_${String(o.value).toLowerCase()}`) || o.label : "—",
      })),
    [t],
  );

  const isPerson = value.client_type === "PERSON";
  const isBusiness = value.client_type === "BUSINESS";

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("monthly_income") && (
          <Input
            label={t("monthly_income") || "Monthly income"}
            value={value.monthly_income ?? ""}
            onChange={(e) => set("monthly_income", e.target.value)}
            required={isRequired("monthly_income")}
          />
        )}
        {isOn("monthly_expenses") && (
          <Input
            label={t("monthly_expenses") || "Monthly expenses"}
            value={value.monthly_expenses ?? ""}
            onChange={(e) => set("monthly_expenses", e.target.value)}
            required={isRequired("monthly_expenses")}
          />
        )}
      </div>

      {isPerson && (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            {isOn("employment_type") && (
              <Select
                label={t("employment_type") || "Employment type"}
                value={value.employment_type ?? ""}
                onChange={(e) =>
                  set("employment_type", (e.target.value || null) as EmploymentType | null)
                }
                options={employmentOptions}
                required={isRequired("employment_type")}
              />
            )}
            {isOn("employer_name") && (
              <Input
                label={t("employer_name") || "Employer name"}
                value={value.employer_name ?? ""}
                onChange={(e) => set("employer_name", e.target.value)}
                required={isRequired("employer_name")}
              />
            )}
            {isOn("job_title") && (
              <Input
                label={t("job_title") || "Job title"}
                value={value.job_title ?? ""}
                onChange={(e) => set("job_title", e.target.value)}
                required={isRequired("job_title")}
              />
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {isOn("employment_duration_months") && (
              <Input
                label={t("employment_duration_months") || "Employment duration (months)"}
                type="number"
                value={
                  value.employment_duration_months === null || value.employment_duration_months === undefined
                    ? ""
                    : String(value.employment_duration_months)
                }
                onChange={(e) =>
                  set("employment_duration_months", e.target.value ? Number(e.target.value) : null)
                }
                required={isRequired("employment_duration_months")}
              />
            )}
          </div>
        </>
      )}

      {isBusiness && (
        <div className="grid sm:grid-cols-3 gap-4">
          {isOn("business_type") && (
            <Input
              label={t("business_type") || "Business type"}
              value={value.business_type ?? ""}
              onChange={(e) => set("business_type", e.target.value)}
              required={isRequired("business_type")}
            />
          )}
          {isOn("business_location_description") && (
            <Input
              label={t("business_location_description") || "Business location"}
              value={value.business_location_description ?? ""}
              onChange={(e) => set("business_location_description", e.target.value)}
              required={isRequired("business_location_description")}
            />
          )}
          {isOn("years_in_business") && (
            <Input
              label={t("years_in_business") || "Years in business"}
              type="number"
              value={
                value.years_in_business === null || value.years_in_business === undefined
                  ? ""
                  : String(value.years_in_business)
              }
              onChange={(e) => set("years_in_business", e.target.value ? Number(e.target.value) : null)}
              required={isRequired("years_in_business")}
            />
          )}
        </div>
      )}
    </div>
  );
}
