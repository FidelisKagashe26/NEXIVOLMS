// clients/ClientForm.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import type { ClientCreatePayload, ClientFormFieldsConfigDTO, ClientFieldPolicy, ClientFieldMode } from "../types";
import type { Option } from "../../../components/ui/Select";
import { listBranches } from "../../branches/api";
import type { BranchDTO } from "../../branches/types";
import { getClientFormFieldsConfig } from "../api";
import { useI18n } from "@/i18n/useI18n";

function readCssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

const clientTypeOptionsBase: Option[] = [
  { value: "PERSON", label: "Person" },
  { value: "BUSINESS", label: "Business" },
];

const genderOptionsBase: Option[] = [
  { value: "", label: "—" },
  { value: "M", label: "Male" },
  { value: "F", label: "Female" },
  { value: "O", label: "Other" },
];

const riskOptionsBase: Option[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

const maritalOptionsBase: Option[] = [
  { value: "", label: "—" },
  { value: "SINGLE", label: "Single" },
  { value: "MARRIED", label: "Married" },
  { value: "DIVORCED", label: "Divorced" },
  { value: "WIDOWED", label: "Widowed" },
  { value: "OTHER", label: "Other" },
];

const employmentOptionsBase: Option[] = [
  { value: "", label: "—" },
  { value: "EMPLOYED", label: "Employed" },
  { value: "SELF_EMPLOYED", label: "Self employed" },
  { value: "UNEMPLOYED", label: "Unemployed" },
  { value: "STUDENT", label: "Student" },
  { value: "RETIRED", label: "Retired" },
];

interface Props {
  initial?: ClientCreatePayload & { initialImageUrl?: string | null };
  onSubmit(values: ClientCreatePayload): Promise<void> | void;
  submitting?: boolean;
}

const defaults: ClientCreatePayload = {
  client_type: "PERSON",

  first_name: "",
  second_name: "",
  last_name: "",
  business_name: "",
  gender: null,

  phone: "",
  alt_phone: null,
  whatsapp_phone: null,
  email: "",

  nida_id: "",
  tin: "",
  date_of_birth: null,

  monthly_income: null,
  monthly_expenses: null,

  address_line1: "",
  ward: "",
  district: "",
  region: "",
  country: "Tanzania",

  risk_level: "LOW",
  risk_reason: "",
  is_blacklisted: false,
  blacklisted_at: null,
  blacklisted_reason: "",
  is_active: true,
  notes: "",

  marital_status: null,
  dependants_count: 0,
  household_size: 0,
  is_home_owned: false,

  emergency_contact_name: "",
  emergency_contact_phone: "",
  emergency_contact_relationship: "",

  employment_type: null,
  employer_name: "",
  job_title: "",
  employment_duration_months: null,

  business_type: "",
  business_location_description: "",
  years_in_business: null,

  branch: null,

  profile_image: null,
};

function hasResultsArray<T>(payload: unknown): payload is { results: T[] } {
  if (typeof payload !== "object" || payload === null) return false;
  const r = (payload as Record<string, unknown>).results;
  return Array.isArray(r);
}
function normalizeResults<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (hasResultsArray<T>(payload)) return (payload as { results: T[] }).results;
  return [];
}

function resolveFieldPolicy(
  entry: ClientFieldMode | ClientFieldPolicy | undefined,
): { enabled: boolean; required: boolean } {
  if (!entry) return { enabled: true, required: false };

  if (typeof entry === "string") {
    if (entry === "OFF" || entry === "HIDDEN") return { enabled: false, required: false };
    if (entry === "OPTIONAL") return { enabled: true, required: false };
    return { enabled: true, required: true }; // ON
  }

  return { enabled: !!entry.enabled, required: !!entry.required };
}

const ClientForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");

  const PRIMARY = useMemo(() => readCssVar("--color-primary", "#4f46e5"), []);
  const SECONDARY = useMemo(() => readCssVar("--color-secondary", "#06b6d4"), []);

  const [v, setV] = useState<ClientCreatePayload>({ ...defaults, ...(initial ?? {}) });

  const set = <K extends keyof ClientCreatePayload>(k: K, val: ClientCreatePayload[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  const branchesQ = useQuery<BranchDTO[]>({
    queryKey: ["branches", { page: 1 }],
    queryFn: async () => normalizeResults<BranchDTO>(await listBranches({ page: 1 })),
    staleTime: 5 * 60 * 1000,
  });

  const branchOptions: Option[] = useMemo(
    () =>
      [{ value: "", label: "—" }].concat(
        (branchesQ.data ?? []).map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` })),
      ),
    [branchesQ.data],
  );

  const { data: formConfig } = useQuery<ClientFormFieldsConfigDTO>({
    queryKey: ["client-form-config"],
    queryFn: getClientFormFieldsConfig,
    staleTime: 5 * 60 * 1000,
  });

  const fieldsConfig = formConfig?.fields_config;
  const hasConfig = Boolean(fieldsConfig && Object.keys(fieldsConfig).length);
  const fieldPolicy = (key: string) => {
    if (hasConfig && fieldsConfig && !(key in fieldsConfig)) return { enabled: false, required: false };
    return resolveFieldPolicy(fieldsConfig ? fieldsConfig[key] : undefined);
  };
  const isOn = (key: string) => fieldPolicy(key).enabled;
  const isReq = (key: string, fallback = false) => fieldPolicy(key).required || fallback;

  // profile image preview (no remove flag; backend doesn't support remove)
  const objectUrlRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(initial?.initialImageUrl ?? null);

  useEffect(() => {
    if (!objectUrlRef.current) setPreview(initial?.initialImageUrl ?? null);
  }, [initial?.initialImageUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const onPickImage = (file: File | null) => {
    set("profile_image", file);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (file) {
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      setPreview(url);
    } else {
      setPreview(initial?.initialImageUrl ?? null);
    }
  };

  const onClearSelection = () => {
    set("profile_image", null);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview(initial?.initialImageUrl ?? null);
  };

  const showProfileImage = isOn("profile_image") || isOn("profile_image_url");

  const onChangeClientType = (nextType: ClientCreatePayload["client_type"]) => {
    if (nextType === v.client_type) return;
    const next: ClientCreatePayload = { ...v, client_type: nextType };
    if (nextType === "PERSON") next.business_name = "";
    else {
      next.first_name = "";
      next.second_name = "";
      next.last_name = "";
    }
    setV(next);
  };

  const clientTypeOptions = useMemo(
    () => clientTypeOptionsBase.map((o) => ({ ...o, label: t(`client_type_${String(o.value).toLowerCase()}`) || o.label })),
    [t],
  );
  const genderOptions = useMemo(
    () => genderOptionsBase.map((o) => ({ ...o, label: o.value ? t(`gender_${String(o.value).toLowerCase()}`) || o.label : "—" })),
    [t],
  );
  const riskOptions = useMemo(
    () => riskOptionsBase.map((o) => ({ ...o, label: t(`risk_${String(o.value).toLowerCase()}`) || o.label })),
    [t],
  );
  const maritalOptions = useMemo(
    () => maritalOptionsBase.map((o) => ({ ...o, label: o.value ? t(`marital_${String(o.value).toLowerCase()}`) || o.label : "—" })),
    [t],
  );
  const employmentOptions = useMemo(
    () => employmentOptionsBase.map((o) => ({ ...o, label: o.value ? t(`employment_${String(o.value).toLowerCase()}`) || o.label : "—" })),
    [t],
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
      className="space-y-6"
    >
      <style>{`
        .tone-form {
          --tone-accent: ${PRIMARY};
          --tone-accent-2: ${SECONDARY};
        }
        .tone-form input[type="checkbox"] { accent-color: var(--tone-accent); }
      `}</style>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("client_type") && (
          <Select
            label={t("client_type")}
            value={v.client_type}
            onChange={(e) => onChangeClientType(e.target.value as ClientCreatePayload["client_type"])}
            options={clientTypeOptions}
          />
        )}

        {isOn("gender") && (
          <Select
            label={t("gender")}
            value={v.gender ?? ""}
            onChange={(e) => set("gender", (e.target.value || null) as ClientCreatePayload["gender"])}
            options={genderOptions}
          />
        )}

        {isOn("risk_level") && (
          <Select
            label={t("risk_level")}
            value={v.risk_level}
            onChange={(e) => set("risk_level", e.target.value as ClientCreatePayload["risk_level"])}
            options={riskOptions}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("marital_status") && (
          <Select
            label={t("marital_status") || "Marital status"}
            value={v.marital_status ?? ""}
            onChange={(e) => set("marital_status", (e.target.value || null) as ClientCreatePayload["marital_status"])}
            options={maritalOptions}
          />
        )}

        {isOn("is_active") && (
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input type="checkbox" checked={!!v.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            {t("active") || "Active"}
          </label>
        )}

        {isOn("is_blacklisted") && (
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={!!v.is_blacklisted}
              onChange={(e) => {
                const checked = e.target.checked;
                setV((s) => ({
                  ...s,
                  is_blacklisted: checked,
                  blacklisted_at: checked ? s.blacklisted_at : null,
                  blacklisted_reason: checked ? s.blacklisted_reason : "",
                }));
              }}
            />
            {t("is_blacklisted") || "Blacklisted"}
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {showProfileImage && (
          <div className="flex gap-3 items-center md:items-start">
            <div className="shrink-0 h-20 w-20 rounded-full overflow-hidden ring-1 ring-gray-200 dark:ring-gray-700 bg-gray-100 dark:bg-gray-800 grid place-items-center text-xs text-gray-500">
              {preview ? <img src={preview} alt="profile" className="h-full w-full object-cover" /> : <span>{t("no_photo") || "No photo"}</span>}
            </div>

            <div className="space-y-2">
              <Input type="file" accept="image/*" onChange={(e) => onPickImage(e.target.files?.[0] ?? null)} />
              {v.profile_image && (
                <Button type="button" variant="outline" onClick={onClearSelection}>
                  {t("clear_selection") || "Clear selection"}
                </Button>
              )}
              {initial?.initialImageUrl && !v.profile_image && (
                <div className="text-xs text-gray-500">
                  {t("photo_on_server_note") ||
                    "Existing server photo cannot be removed from this form; upload a new photo to replace it."}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
          {v.client_type === "PERSON" ? (
            <>
              {isOn("first_name") && <Input label={t("first_name")} value={v.first_name ?? ""} onChange={(e) => set("first_name", e.target.value)} />}
              {isOn("second_name") && <Input label={t("second_name") || "Second name"} value={v.second_name ?? ""} onChange={(e) => set("second_name", e.target.value)} />}
              {isOn("last_name") && <Input label={t("last_name")} value={v.last_name ?? ""} onChange={(e) => set("last_name", e.target.value)} />}
            </>
          ) : (
            <>
              {isOn("business_name") && <Input label={t("business_name")} value={v.business_name ?? ""} onChange={(e) => set("business_name", e.target.value)} />}
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("phone") && (
          <Input label={t("phone")} value={v.phone ?? ""} onChange={(e) => set("phone", e.target.value)} required={isReq("phone", true)} />
        )}
        {isOn("alt_phone") && <Input label={t("alt_phone") || "Alt. phone"} value={v.alt_phone ?? ""} onChange={(e) => set("alt_phone", e.target.value)} />}
        {isOn("whatsapp_phone") && <Input label={t("whatsapp_phone") || "WhatsApp phone"} value={v.whatsapp_phone ?? ""} onChange={(e) => set("whatsapp_phone", e.target.value)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("email") && <Input label={t("email")} type="email" value={v.email ?? ""} onChange={(e) => set("email", e.target.value)} />}
        {isOn("branch") && <Select label={t("branch")} value={v.branch ?? ""} onChange={(e) => set("branch", (e.target.value || null) as ClientCreatePayload["branch"])} options={branchOptions} />}
        {isOn("nida_id") && <Input label="NIDA" value={v.nida_id ?? ""} onChange={(e) => set("nida_id", e.target.value)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("tin") && <Input label={t("tin") || "TIN"} value={v.tin ?? ""} onChange={(e) => set("tin", e.target.value)} />}
        {isOn("date_of_birth") && <Input label={t("date_of_birth")} type="date" value={(v.date_of_birth ?? "") as string} onChange={(e) => set("date_of_birth", (e.target.value || null) as string | null)} />}
        {isOn("blacklisted_at") && (
          <Input
            label={t("blacklisted_at") || "Blacklisted at"}
            type="datetime-local"
            value={(v.blacklisted_at ?? "") as string}
            onChange={(e) => set("blacklisted_at", (e.target.value || null) as string | null)}
            disabled={!v.is_blacklisted}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("monthly_income") && <Input label={t("monthly_income") || "Monthly income"} value={v.monthly_income ?? ""} onChange={(e) => set("monthly_income", e.target.value ? e.target.value : null)} />}
        {isOn("monthly_expenses") && <Input label={t("monthly_expenses") || "Monthly expenses"} value={v.monthly_expenses ?? ""} onChange={(e) => set("monthly_expenses", e.target.value ? e.target.value : null)} />}
        {isOn("risk_reason") && <Input label={t("risk_reason") || "Risk reason"} value={v.risk_reason ?? ""} onChange={(e) => set("risk_reason", e.target.value)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("address_line1") && <Input label={t("address_line1")} value={v.address_line1 ?? ""} onChange={(e) => set("address_line1", e.target.value)} />}
        {isOn("ward") && <Input label={t("ward")} value={v.ward ?? ""} onChange={(e) => set("ward", e.target.value)} />}
        {isOn("district") && <Input label={t("district")} value={v.district ?? ""} onChange={(e) => set("district", e.target.value)} />}
        {isOn("region") && <Input label={t("region")} value={v.region ?? ""} onChange={(e) => set("region", e.target.value)} />}
        {isOn("country") && <Input label={t("country")} value={v.country ?? ""} onChange={(e) => set("country", e.target.value)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("dependants_count") && <Input label={t("dependants_count") || "Dependants"} type="number" value={String(v.dependants_count ?? 0)} onChange={(e) => set("dependants_count", e.target.value ? Number(e.target.value) : 0)} />}
        {isOn("household_size") && <Input label={t("household_size") || "Household size"} type="number" value={String(v.household_size ?? 0)} onChange={(e) => set("household_size", e.target.value ? Number(e.target.value) : 0)} />}
        {isOn("is_home_owned") && (
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input type="checkbox" checked={!!v.is_home_owned} onChange={(e) => set("is_home_owned", e.target.checked)} />
            {t("is_home_owned") || "Home owned"}
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("emergency_contact_name") && <Input label={t("emergency_contact_name") || "Emergency contact name"} value={v.emergency_contact_name ?? ""} onChange={(e) => set("emergency_contact_name", e.target.value)} />}
        {isOn("emergency_contact_phone") && <Input label={t("emergency_contact_phone") || "Emergency phone"} value={v.emergency_contact_phone ?? ""} onChange={(e) => set("emergency_contact_phone", e.target.value)} />}
        {isOn("emergency_contact_relationship") && <Input label={t("emergency_contact_relationship") || "Emergency relationship"} value={v.emergency_contact_relationship ?? ""} onChange={(e) => set("emergency_contact_relationship", e.target.value)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("employment_type") && <Select label={t("employment_type") || "Employment type"} value={v.employment_type ?? ""} onChange={(e) => set("employment_type", (e.target.value || null) as ClientCreatePayload["employment_type"])} options={employmentOptions} />}
        {isOn("employer_name") && <Input label={t("employer_name") || "Employer name"} value={v.employer_name ?? ""} onChange={(e) => set("employer_name", e.target.value)} />}
        {isOn("job_title") && <Input label={t("job_title") || "Job title"} value={v.job_title ?? ""} onChange={(e) => set("job_title", e.target.value)} />}
        {isOn("employment_duration_months") && <Input label={t("employment_duration_months") || "Employment duration (months)"} type="number" value={v.employment_duration_months === null ? "" : String(v.employment_duration_months)} onChange={(e) => set("employment_duration_months", e.target.value ? Number(e.target.value) : null)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("business_type") && <Input label={t("business_type") || "Business type"} value={v.business_type ?? ""} onChange={(e) => set("business_type", e.target.value)} />}
        {isOn("business_location_description") && <Input label={t("business_location_description") || "Business location"} value={v.business_location_description ?? ""} onChange={(e) => set("business_location_description", e.target.value)} />}
        {isOn("years_in_business") && <Input label={t("years_in_business") || "Years in business"} type="number" value={v.years_in_business === null ? "" : String(v.years_in_business)} onChange={(e) => set("years_in_business", e.target.value ? Number(e.target.value) : null)} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isOn("notes") && <Input label={t("notes") || "Notes"} value={v.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />}
      </div>

      <Button type="submit" disabled={submitting} style={{ background: PRIMARY, color: "#fff" }}>
        {submitting ? t("saving") || "Saving…" : t("save") || "Save"}
      </Button>
    </form>
  );
};

export default ClientForm;
