import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";
import { getClientFormFieldsConfig, updateClientFormFieldsConfig } from "../api";

type FieldMode = "ON" | "OFF";

type FieldDef = {
  key: string;
  labelKey: string;
  fallbackLabel: string;
};

type FieldGroup = {
  id: string;
  labelKey: string;
  fallbackLabel: string;
  fields: FieldDef[];
};

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const FIELD_GROUPS: FieldGroup[] = [
  {
    id: "basic",
    labelKey: "client_fields_group_basic",
    fallbackLabel: "Basic info",
    fields: [
      { key: "client_type", labelKey: "client_type", fallbackLabel: "Client type" },
      { key: "first_name", labelKey: "first_name", fallbackLabel: "First name" },
      { key: "second_name", labelKey: "second_name", fallbackLabel: "Second name" },
      { key: "last_name", labelKey: "last_name", fallbackLabel: "Last name" },
      { key: "business_name", labelKey: "business_name", fallbackLabel: "Business name" },
      { key: "gender", labelKey: "gender", fallbackLabel: "Gender" },
      { key: "profile_image", labelKey: "profile_image", fallbackLabel: "Profile image upload" },
      { key: "profile_image_url", labelKey: "profile_image", fallbackLabel: "Profile image" },
    ],
  },
  {
    id: "contact",
    labelKey: "client_fields_group_contact",
    fallbackLabel: "Contact",
    fields: [
      { key: "phone", labelKey: "phone", fallbackLabel: "Phone" },
      { key: "alt_phone", labelKey: "alt_phone", fallbackLabel: "Alt phone" },
      { key: "whatsapp_phone", labelKey: "whatsapp_phone", fallbackLabel: "WhatsApp phone" },
      { key: "email", labelKey: "email", fallbackLabel: "Email" },
      { key: "branch", labelKey: "branch", fallbackLabel: "Branch" },
    ],
  },
  {
    id: "ids",
    labelKey: "client_fields_group_ids",
    fallbackLabel: "IDs & dates",
    fields: [
      { key: "nida_id", labelKey: "nida_id", fallbackLabel: "NIDA ID" },
      { key: "tin", labelKey: "tin", fallbackLabel: "TIN" },
      { key: "date_of_birth", labelKey: "date_of_birth", fallbackLabel: "Date of birth" },
    ],
  },
  {
    id: "address",
    labelKey: "client_fields_group_address",
    fallbackLabel: "Address",
    fields: [
      { key: "address_line1", labelKey: "address_line1", fallbackLabel: "Address line 1" },
      { key: "ward", labelKey: "ward", fallbackLabel: "Ward" },
      { key: "district", labelKey: "district", fallbackLabel: "District" },
      { key: "region", labelKey: "region", fallbackLabel: "Region" },
      { key: "country", labelKey: "country", fallbackLabel: "Country" },
    ],
  },
  {
    id: "financial",
    labelKey: "client_fields_group_financial",
    fallbackLabel: "Financial & risk",
    fields: [
      { key: "monthly_income", labelKey: "monthly_income", fallbackLabel: "Monthly income" },
      { key: "monthly_expenses", labelKey: "monthly_expenses", fallbackLabel: "Monthly expenses" },
      { key: "risk_level", labelKey: "risk_level", fallbackLabel: "Risk level" },
      { key: "risk_reason", labelKey: "risk_reason", fallbackLabel: "Risk reason" },
      { key: "is_blacklisted", labelKey: "is_blacklisted", fallbackLabel: "Blacklisted flag" },
      { key: "blacklisted_at", labelKey: "blacklisted_at", fallbackLabel: "Blacklisted at" },
      { key: "blacklisted_reason", labelKey: "blacklisted_reason", fallbackLabel: "Blacklist reason" },
      { key: "is_active", labelKey: "is_active", fallbackLabel: "Active flag" },
      { key: "notes", labelKey: "notes", fallbackLabel: "Notes" },
    ],
  },
  {
    id: "kyc",
    labelKey: "client_fields_group_kyc",
    fallbackLabel: "KYC & banking",
    fields: [
      { key: "kyc_bank_name", labelKey: "bank_name", fallbackLabel: "Bank name" },
      { key: "kyc_account_name", labelKey: "account_name", fallbackLabel: "Account name" },
      { key: "kyc_account_number", labelKey: "account_number", fallbackLabel: "Account number" },
      { key: "kyc_postal_address", labelKey: "postal_address", fallbackLabel: "Postal address" },
      { key: "kyc_post_code", labelKey: "post_code", fallbackLabel: "Post code" },
      { key: "kyc_education_level", labelKey: "education_level", fallbackLabel: "Education level" },
      { key: "kyc_occupation", labelKey: "occupation", fallbackLabel: "Occupation" },
      { key: "kyc_source_of_funds", labelKey: "source_of_funds", fallbackLabel: "Source of funds" },
      { key: "kyc_expected_monthly_turnover", labelKey: "expected_monthly_turnover", fallbackLabel: "Expected monthly turnover" },
      { key: "kyc_is_pep", labelKey: "is_pep", fallbackLabel: "Politically exposed person" },
      { key: "kyc_aml_notes", labelKey: "aml_notes", fallbackLabel: "AML notes" },
    ],
  },
  {
    id: "household",
    labelKey: "client_fields_group_household",
    fallbackLabel: "Household",
    fields: [
      { key: "marital_status", labelKey: "marital_status", fallbackLabel: "Marital status" },
      { key: "dependants_count", labelKey: "dependants_count", fallbackLabel: "Dependants" },
      { key: "household_size", labelKey: "household_size", fallbackLabel: "Household size" },
      { key: "is_home_owned", labelKey: "is_home_owned", fallbackLabel: "Home owned" },
    ],
  },
  {
    id: "emergency",
    labelKey: "client_fields_group_emergency",
    fallbackLabel: "Emergency contact",
    fields: [
      { key: "emergency_contact_name", labelKey: "emergency_contact_name", fallbackLabel: "Emergency contact name" },
      { key: "emergency_contact_phone", labelKey: "emergency_contact_phone", fallbackLabel: "Emergency contact phone" },
      { key: "emergency_contact_relationship", labelKey: "emergency_contact_relationship", fallbackLabel: "Relationship to client" },
    ],
  },
  {
    id: "employment",
    labelKey: "client_fields_group_employment",
    fallbackLabel: "Employment & business",
    fields: [
      { key: "employment_type", labelKey: "employment_type", fallbackLabel: "Employment type" },
      { key: "employer_name", labelKey: "employer_name", fallbackLabel: "Employer name" },
      { key: "job_title", labelKey: "job_title", fallbackLabel: "Job title" },
      { key: "employment_duration_months", labelKey: "employment_duration_months", fallbackLabel: "Employment duration (months)" },
      { key: "business_type", labelKey: "business_type", fallbackLabel: "Business type" },
      { key: "business_location_description", labelKey: "business_location_description", fallbackLabel: "Business location" },
      { key: "years_in_business", labelKey: "years_in_business", fallbackLabel: "Years in business" },
    ],
  },
];

const ALL_FIELD_KEYS = FIELD_GROUPS.flatMap((g) => g.fields.map((f) => f.key));

type AnyObj = Record<string, unknown>;
type Policy = { enabled?: boolean };

function extractConfigMap(data: unknown): Record<string, unknown> {
  const d = (data ?? {}) as AnyObj;

  // support: { fields }, { fields_config }, { fields_config: { fields } }
  const directFields = d.fields;
  if (directFields && typeof directFields === "object" && !Array.isArray(directFields)) {
    return directFields as Record<string, unknown>;
  }

  const fc = d.fields_config;
  if (fc && typeof fc === "object" && !Array.isArray(fc)) {
    const fcObj = fc as AnyObj;
    if (fcObj.fields && typeof fcObj.fields === "object" && !Array.isArray(fcObj.fields)) {
      return fcObj.fields as Record<string, unknown>;
    }
    return fc as Record<string, unknown>;
  }

  return {};
}

function toMode(v: unknown): FieldMode {
  if (v === "OFF") return "OFF";
  if (v === "ON") return "ON";

  if (v && typeof v === "object") {
    const p = v as Policy;
    if (p.enabled === false) return "OFF";
    if (p.enabled === true) return "ON";
  }

  // default
  return "ON";
}

export default function RoleClientFieldsPage() {
  const { t } = useI18n("common");
  const qc = useQueryClient();

  const configQ = useQuery({
    queryKey: ["client-form-config"],
    queryFn: () => getClientFormFieldsConfig(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const [fields, setFields] = React.useState<Record<string, FieldMode>>({});
  const [dirty, setDirty] = React.useState(false);

  React.useEffect(() => {
    if (!configQ.data) return;

    const apiMap = extractConfigMap(configQ.data);
    const next: Record<string, FieldMode> = {};

    ALL_FIELD_KEYS.forEach((key) => {
      next[key] = toMode(apiMap[key]);
    });

    setFields(next);
    setDirty(false);
  }, [configQ.data]);

  const saveMut = useMutation({
    mutationFn: (payload: Record<string, FieldMode>) => updateClientFormFieldsConfig(payload),
    onSuccess: (data) => {
      qc.setQueryData(["client-form-config"], data);
      setDirty(false);
    },
  });

  const setFieldMode = (key: string, mode: FieldMode) => {
    setFields((prev) => ({ ...prev, [key]: mode }));
    setDirty(true);
  };

  const selectAll = () => {
    const next: Record<string, FieldMode> = {};
    ALL_FIELD_KEYS.forEach((key) => (next[key] = "ON"));
    setFields(next);
    setDirty(true);
  };

  const clearAll = () => {
    const next: Record<string, FieldMode> = {};
    ALL_FIELD_KEYS.forEach((key) => (next[key] = "OFF"));
    setFields(next);
    setDirty(true);
  };

  const handleSave = () => {
    if (!ALL_FIELD_KEYS.length) return;

    let payload = fields;

    // ikiwa state iko empty, default all ON
    if (!Object.keys(fields).length) {
      const next: Record<string, FieldMode> = {};
      ALL_FIELD_KEYS.forEach((key) => (next[key] = "ON"));
      setFields(next);
      payload = next;
      setDirty(true);
    }

    saveMut.mutate(payload);
  };

  if (configQ.isLoading && !configQ.data) return <div>{t("loading") || "Loading…"}</div>;

  if (configQ.isError) {
    return (
      <div className="text-sm text-red-600">
        {t("load_failed") || "Failed to load client form configuration"}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-sm">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("client_form_fields_title") || "Client form fields"}</h1>

          {dirty && (
            <div className="text-xs text-amber-700 dark:text-amber-300">
              {t("unsaved_changes") || "You have unsaved changes."}
            </div>
          )}

          {saveMut.isSuccess && !dirty && (
            <div className="text-xs text-emerald-700 dark:text-emerald-300">
              {t("saved") || "Saved"}
            </div>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            onClick={selectAll}
            className="border-current text-xs sm:text-sm"
            style={{ color: PRIMARY }}
          >
            {t("select_all") || "Select all (ON)"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={clearAll}
            className="border-current text-xs sm:text-sm"
            style={{ color: PRIMARY }}
          >
            {t("clear_all") || "Clear all (OFF)"}
          </Button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
        {t("client_form_fields_help") ||
          "Use these switches to decide which client fields are live in your forms. When a field is OFF it can be hidden or ignored completely."}
      </p>

      <div className="grid gap-4">
        {FIELD_GROUPS.map((group) => (
          <section
            key={group.id}
            className="border rounded-lg p-4 bg-white dark:bg-[#0f1115] dark:border-gray-800"
          >
            <h2 className="font-semibold mb-3 text-sm sm:text-base">
              {t(group.labelKey) || group.fallbackLabel}
            </h2>

            <div className="space-y-2 text-xs sm:text-sm">
              {group.fields.map((field) => {
                const mode: FieldMode = fields[field.key] ?? "ON";
                const name = `field-${field.key}`;

                return (
                  <div
                    key={field.key}
                    className="flex items-center justify-between gap-3 py-1 border-b border-dashed border-gray-100 dark:border-gray-800 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{t(field.labelKey) || field.fallbackLabel}</div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400">{field.key}</div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={name}
                          checked={mode === "ON"}
                          onChange={() => setFieldMode(field.key, "ON")}
                        />
                        <span className="text-xs">{t("client_field_on") || "On / live"}</span>
                      </label>

                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={name}
                          checked={mode === "OFF"}
                          onChange={() => setFieldMode(field.key, "OFF")}
                        />
                        <span className="text-xs">{t("client_field_off") || "Off / hidden"}</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleSave}
          disabled={saveMut.isPending}
          className="text-xs sm:text-sm"
          style={{ background: PRIMARY, color: "#fff" }}
        >
          {saveMut.isPending ? t("saving") || "Saving…" : t("save") || "Save"}
        </Button>
      </div>

      {saveMut.isError && <div className="text-sm text-red-600">{t("save_failed") || "Save failed"}.</div>}
    </div>
  );
}
