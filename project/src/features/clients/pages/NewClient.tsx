import React from "react";
import { useNavigate } from "react-router-dom";
import {
  approveClientApplication,
  completeClientApplication,
  completeClientApplicationPartE,
  createClientApplicationPartA,
  createGuarantor,
  deleteGuarantor,
  updateClientApplicationPartA,
  updateClientApplicationPartB,
  updateClientApplicationPartC,
  updateClientApplicationPartD,
  updateGuarantor,
} from "../api";
import type {
  ClientApplicationPartARequest,
  ClientApplicationPartBRequest,
  ClientApplicationPartCRequest,
  ClientApplicationPartDRequest,
  ClientCreatePayload,
  GuarantorPayload,
} from "../types";

import ClientBasicsForm from "../components/ClientBasicsForm";
import ClientHouseholdForm from "../components/ClientHouseholdForm";
import ClientEmploymentBusinessForm from "../components/ClientEmploymentBusinessForm";
import ClientGuarantorsForm, { GuarantorDraft } from "../components/ClientGuarantorsForm";

import { Input } from "../../../components/ui/Input";
import { Select, type Option } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";
import { useClientFieldVisibility } from "../utils/useClientFieldVisibility";

type Step = 1 | 2 | 3 | 4 | 5;

type KycDraft = Pick<
  ClientApplicationPartDRequest,
  | "kyc_bank_name"
  | "kyc_account_name"
  | "kyc_account_number"
  | "kyc_post_code"
  | "kyc_postal_address"
  | "kyc_education_level"
  | "kyc_occupation"
  | "kyc_source_of_funds"
  | "kyc_expected_monthly_turnover"
  | "kyc_is_pep"
  | "kyc_aml_notes"
>;

const TOTAL_STEPS = 5;

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const defaultsClient: ClientCreatePayload = {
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

const EDU_OPTIONS: Option[] = [
  { value: "", label: "-" },
  { value: "PRIMARY", label: "Primary" },
  { value: "SECONDARY", label: "Secondary" },
  { value: "VOCATIONAL", label: "Vocational" },
  { value: "DIPLOMA", label: "Diploma" },
  { value: "BACHELOR", label: "Bachelor" },
  { value: "MASTERS", label: "Masters" },
  { value: "PHD", label: "PhD" },
];

const RISK_OPTIONS: Option[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

function trimToNull(value?: string | null) {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function normalizeDecimal(value?: string | null) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed ? trimmed : null;
}

type PartCardProps = {
  title: string;
  saveLabel: string;
  children: React.ReactNode;
  onSave(): void;
  saving?: boolean;
};

function PartCard({ title, saveLabel, children, onSave, saving }: PartCardProps) {
  return (
    <section className="bg-white dark:bg-[#0f1115] border dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-sm sm:text-base">{title}</h2>
        <Button
          type="button"
          variant="outline"
          className="text-xs sm:text-sm border-current"
          onClick={onSave}
          disabled={saving}
        >
          {saving ? "Saving..." : saveLabel}
        </Button>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export default function NewClient() {
  const nav = useNavigate();
  const { t } = useI18n("common");
  const { isOn, isRequired } = useClientFieldVisibility();

  const [step, setStep] = React.useState<Step>(1);
  const [maxStep, setMaxStep] = React.useState<Step>(1);
  const [applicationId, setApplicationId] = React.useState<string | null>(null);
  const [applicationRef, setApplicationRef] = React.useState<string | null>(null);
  const [client, setClient] = React.useState<ClientCreatePayload>(defaultsClient);
  const [kyc, setKyc] = React.useState<KycDraft>({});
  const [guarantors, setGuarantors] = React.useState<GuarantorDraft[]>([]);
  const [saving, setSaving] = React.useState(false);
  const [finishing, setFinishing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);

  const isPerson = client.client_type === "PERSON";
  const hasName = isPerson
    ? Boolean(client.first_name?.trim() || client.last_name?.trim())
    : Boolean(client.business_name?.trim());
  const hasPhone = Boolean(client.phone?.trim());
  const canContinueStep1 = hasName && hasPhone;

  const progress = Math.round((step / TOTAL_STEPS) * 100);

  const saveSectionLabel = (t("client_save_section") || "Save this section") as string;

  const pickEnabledFields = React.useCallback(
    <T extends Record<string, unknown>>(payload: T, overrides: Record<string, boolean> = {}) => {
      const next: Record<string, unknown> = {};
      Object.entries(payload).forEach(([key, value]) => {
        const enabled = overrides[key] ?? isOn(key);
        if (!enabled) return;
        if (value === undefined) return;
        next[key] = value;
      });
      return next as T;
    },
    [isOn],
  );

  const buildPartA = (): ClientApplicationPartARequest => {
    const profileImageOn = isOn("profile_image") || isOn("profile_image_url");

    return pickEnabledFields(
      {
        client_type: client.client_type,
        gender: client.gender ?? null,
        branch: client.branch ?? null,
        profile_image: client.profile_image ?? undefined,

        first_name: client.first_name ?? "",
        second_name: client.second_name ?? "",
        last_name: client.last_name ?? "",
        business_name: client.business_name ?? "",

        nida_id: client.nida_id ?? "",
        phone: trimToNull(client.phone),
        email: client.email ?? "",
        alt_phone: trimToNull(client.alt_phone ?? null),
        whatsapp_phone: trimToNull(client.whatsapp_phone ?? null),

        address_line1: client.address_line1 ?? "",
        ward: client.ward ?? "",
        district: client.district ?? "",
        region: client.region ?? "",
        country: client.country ?? "Tanzania",
        date_of_birth: client.date_of_birth ?? null,
        tin: client.tin ?? "",
      },
      { profile_image: profileImageOn },
    );
  };

  const buildPartB = (): ClientApplicationPartBRequest =>
    pickEnabledFields({
      marital_status: client.marital_status ?? null,
      dependants_count: client.dependants_count ?? 0,
      household_size: client.household_size ?? 0,
      is_home_owned: Boolean(client.is_home_owned),
      emergency_contact_name: client.emergency_contact_name ?? "",
      emergency_contact_phone: client.emergency_contact_phone ?? "",
      emergency_contact_relationship: client.emergency_contact_relationship ?? "",
    });

  const buildPartC = (): ClientApplicationPartCRequest =>
    pickEnabledFields({
      employment_type: client.employment_type ?? null,
      employer_name: client.employer_name ?? "",
      job_title: client.job_title ?? "",
      employment_duration_months: client.employment_duration_months ?? null,
      business_type: client.business_type ?? "",
      business_location_description: client.business_location_description ?? "",
      years_in_business: client.years_in_business ?? null,
      monthly_income: normalizeDecimal(client.monthly_income ?? null),
      monthly_expenses: normalizeDecimal(client.monthly_expenses ?? null),
    });

  const buildPartD = (): ClientApplicationPartDRequest =>
    pickEnabledFields({
      kyc_bank_name: kyc.kyc_bank_name ?? "",
      kyc_account_name: kyc.kyc_account_name ?? "",
      kyc_account_number: kyc.kyc_account_number ?? "",
      kyc_post_code: kyc.kyc_post_code ?? "",
      kyc_postal_address: kyc.kyc_postal_address ?? "",
      kyc_education_level: kyc.kyc_education_level ?? "",
      kyc_occupation: kyc.kyc_occupation ?? "",
      kyc_source_of_funds: kyc.kyc_source_of_funds ?? "",
      kyc_expected_monthly_turnover: normalizeDecimal(kyc.kyc_expected_monthly_turnover ?? null),
      kyc_is_pep: Boolean(kyc.kyc_is_pep),
      kyc_aml_notes: kyc.kyc_aml_notes ?? "",

      risk_level: client.risk_level,
      risk_reason: client.risk_reason ?? "",
      notes: client.notes ?? "",
      is_blacklisted: Boolean(client.is_blacklisted),
      blacklisted_reason: client.blacklisted_reason ?? "",
    });

  const savePartA = async (advance = false) => {
    if (!canContinueStep1) {
      setError(t("fill_required") || "Fill required fields before continuing.");
      return;
    }

    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      const payload = buildPartA();
      const res = applicationId
        ? await updateClientApplicationPartA(applicationId, payload)
        : await createClientApplicationPartA(payload);

      setApplicationId(res.id);
      setApplicationRef(res.reference);

      const nextStep = 2 as Step;
      setMaxStep((prev) => (prev < nextStep ? nextStep : prev));
      if (advance) {
        setStep(nextStep);
      } else {
        setStatus(t("saved") || "Saved");
      }
    } catch (err) {
      setError(t("save_failed") || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const savePartB = async (advance = false) => {
    if (!applicationId) {
      setError(t("save_failed") || "Save failed");
      return;
    }

    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      await updateClientApplicationPartB(applicationId, buildPartB());
      const nextStep = 3 as Step;
      setMaxStep((prev) => (prev < nextStep ? nextStep : prev));
      if (advance) {
        setStep(nextStep);
      } else {
        setStatus(t("saved") || "Saved");
      }
    } catch (err) {
      setError(t("save_failed") || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const savePartC = async (advance = false) => {
    if (!applicationId) {
      setError(t("save_failed") || "Save failed");
      return;
    }

    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      await updateClientApplicationPartC(applicationId, buildPartC());
      const nextStep = 4 as Step;
      setMaxStep((prev) => (prev < nextStep ? nextStep : prev));
      if (advance) {
        setStep(nextStep);
      } else {
        setStatus(t("saved") || "Saved");
      }
    } catch (err) {
      setError(t("save_failed") || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const savePartD = async (advance = false) => {
    if (!applicationId) {
      setError(t("save_failed") || "Save failed");
      return;
    }

    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      await updateClientApplicationPartD(applicationId, buildPartD());
      const nextStep = 5 as Step;
      setMaxStep((prev) => (prev < nextStep ? nextStep : prev));
      if (advance) {
        setStep(nextStep);
      } else {
        setStatus(t("saved") || "Saved");
      }
    } catch (err) {
      setError(t("save_failed") || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const syncGuarantors = async () => {
    if (!applicationId) return;

    const updates = await Promise.all(
      guarantors.map(async (g) => {
        const payload: GuarantorPayload = {
          application: applicationId,
          guarantor_type: g.guarantor_type,
          full_name: g.full_name.trim(),
          phone: g.phone.trim(),
          nida_id: g.nida_id ?? "",
          alt_phone: g.alt_phone ?? "",
          email: g.email ?? "",
          relationship_to_client: g.relationship_to_client ?? "",
          address_line1: g.address_line1 ?? "",
          ward: g.ward ?? "",
          district: g.district ?? "",
          region: g.region ?? "",
          country: g.country ?? "Tanzania",
          occupation: g.occupation ?? "",
          notes: g.notes ?? "",
        };

        if (g.id) {
          const updated = await updateGuarantor(g.id, payload);
          return { ...g, id: updated.id };
        }

        const created = await createGuarantor(payload);
        return { ...g, id: created.id };
      }),
    );

    setGuarantors(updates);
  };

  const handleRemoveGuarantor = async (index: number) => {
    const target = guarantors[index];
    if (!target) return;

    if (target.id) {
      setSaving(true);
      setError(null);
      try {
        await deleteGuarantor(target.id);
      } catch (err) {
        setError(t("save_failed") || "Save failed");
        setSaving(false);
        return;
      } finally {
        setSaving(false);
      }
    }

    setGuarantors((prev) => prev.filter((_, i) => i !== index));
  };

  const finishRegistration = async () => {
    if (!applicationId) {
      setError(t("save_failed") || "Save failed");
      return;
    }

    if (!guarantors.length) {
      setError(t("guarantor_required") || "Add at least one guarantor before finishing.");
      return;
    }

    const hasInvalidGuarantor = guarantors.some(
      (g) => !g.full_name.trim() || !g.phone.trim(),
    );
    if (hasInvalidGuarantor) {
      setError(t("fill_required") || "Fill required fields before continuing.");
      return;
    }

    setFinishing(true);
    setError(null);
    setStatus(null);

    try {
      await syncGuarantors();
      await completeClientApplicationPartE(applicationId);

      try {
        await completeClientApplication(applicationId);
        const clientRes = await approveClientApplication(applicationId);
        nav(`/clients/${clientRes.id}`, { replace: true });
        return;
      } catch (err) {
        setStatus(t("application_saved_for_review") || "Application saved and awaiting review.");
      }
    } catch (err) {
      setError(t("save_failed") || "Save failed");
    } finally {
      setFinishing(false);
    }
  };

  const handleBack = () => {
    if (step === 1) {
      nav("/clients");
      return;
    }
    setStep((prev) => (prev > 1 ? ((prev - 1) as Step) : prev));
  };

  const stepLabels: Record<Step, string> = {
    1: t("client_step_applicant") || "Applicant",
    2: t("client_step_household") || "Household",
    3: t("client_step_employment") || "Employment",
    4: t("client_step_kyc") || "KYC & risk",
    5: t("client_step_guarantors") || "Guarantors",
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-semibold">{stepLabels[step]}</h1>
            {applicationRef && (
              <div className="text-xs text-gray-500 dark:text-gray-300">{t("reference") || "Reference"}: {applicationRef}</div>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {([1, 2, 3, 4, 5] as Step[]).map((s) => {
              const disabled = s > maxStep || saving || finishing;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => !disabled && setStep(s)}
                  disabled={disabled}
                >
                  <div
                    className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center border text-xs sm:text-sm ${
                      step === s ? "text-white" : "text-gray-600 dark:text-gray-300 bg-transparent"
                    }`}
                    style={{
                      background: step === s ? PRIMARY : "transparent",
                      borderColor: step === s ? PRIMARY : "rgba(148,163,184,0.7)",
                    }}
                  >
                    {s}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          <span className="whitespace-nowrap">{t("client_registration_progress") || "Registration progress"}</span>
          <div className="flex-1 max-w-xs h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${progress}%`, background: PRIMARY }} />
          </div>
          <span className="font-medium">{progress}%</span>
        </div>

        {!canContinueStep1 && step === 1 && (
          <div className="text-xs text-amber-700 dark:text-amber-300">
            {t("fill_required") || "Fill required fields: phone + (first or last name) or business name."}
          </div>
        )}
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <PartCard
            title={t("client_part_a_title") || "Part A: Applicant basics & contacts"}
            saveLabel={saveSectionLabel}
            onSave={() => savePartA(false)}
            saving={saving}
          >
            <ClientBasicsForm value={client} onChange={setClient} />
          </PartCard>
        </div>
      )}

      {step === 2 && (
        <PartCard
          title={t("client_part_b_title") || "Part B: Household & emergency contacts"}
          saveLabel={saveSectionLabel}
          onSave={() => savePartB(false)}
          saving={saving}
        >
          <ClientHouseholdForm value={client} onChange={setClient} />
        </PartCard>
      )}

      {step === 3 && (
        <PartCard
          title={t("client_part_c_title") || "Part C: Employment / business & income"}
          saveLabel={saveSectionLabel}
          onSave={() => savePartC(false)}
          saving={saving}
        >
          <ClientEmploymentBusinessForm value={client} onChange={setClient} />
        </PartCard>
      )}

      {step === 4 && (
        <PartCard
          title={t("client_part_d_title") || "Part D: KYC, banking & risk"}
          saveLabel={saveSectionLabel}
          onSave={() => savePartD(false)}
          saving={saving}
        >
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              {isOn("kyc_bank_name") && (
                <Input
                  label={t("bank_name") || "Bank name"}
                  value={kyc.kyc_bank_name ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_bank_name: e.target.value }))}
                  required={isRequired("kyc_bank_name")}
                />
              )}
              {isOn("kyc_account_name") && (
                <Input
                  label={t("account_name") || "Account name"}
                  value={kyc.kyc_account_name ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_account_name: e.target.value }))}
                  required={isRequired("kyc_account_name")}
                />
              )}
              {isOn("kyc_account_number") && (
                <Input
                  label={t("account_number") || "Account number"}
                  value={kyc.kyc_account_number ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_account_number: e.target.value }))}
                  required={isRequired("kyc_account_number")}
                />
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {isOn("kyc_postal_address") && (
                <Input
                  label={t("postal_address") || "Postal address"}
                  value={kyc.kyc_postal_address ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_postal_address: e.target.value }))}
                  required={isRequired("kyc_postal_address")}
                />
              )}
              {isOn("kyc_post_code") && (
                <Input
                  label={t("post_code") || "Post code"}
                  value={kyc.kyc_post_code ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_post_code: e.target.value }))}
                  required={isRequired("kyc_post_code")}
                />
              )}
              {isOn("kyc_education_level") && (
                <Select
                  label={t("education_level") || "Education level"}
                  value={(kyc.kyc_education_level as string) ?? ""}
                  onChange={(e) =>
                    setKyc((p) => ({
                      ...p,
                      kyc_education_level: e.target.value ? (e.target.value as KycDraft["kyc_education_level"]) : "",
                    }))
                  }
                  options={EDU_OPTIONS}
                  required={isRequired("kyc_education_level")}
                />
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {isOn("kyc_occupation") && (
                <Input
                  label={t("occupation") || "Occupation"}
                  value={kyc.kyc_occupation ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_occupation: e.target.value }))}
                  required={isRequired("kyc_occupation")}
                />
              )}
              {isOn("kyc_source_of_funds") && (
                <Input
                  label={t("source_of_funds") || "Source of funds"}
                  value={kyc.kyc_source_of_funds ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_source_of_funds: e.target.value }))}
                  required={isRequired("kyc_source_of_funds")}
                />
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {isOn("kyc_expected_monthly_turnover") && (
                <Input
                  label={t("expected_monthly_turnover") || "Expected monthly turnover"}
                  value={kyc.kyc_expected_monthly_turnover ?? ""}
                  onChange={(e) => setKyc((p) => ({ ...p, kyc_expected_monthly_turnover: e.target.value }))}
                  required={isRequired("kyc_expected_monthly_turnover")}
                />
              )}
              {isOn("kyc_is_pep") && (
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <input
                    type="checkbox"
                    checked={Boolean(kyc.kyc_is_pep)}
                    onChange={(e) => setKyc((p) => ({ ...p, kyc_is_pep: e.target.checked }))}
                  />
                  {t("is_pep") || "Politically exposed person"}
                </label>
              )}
            </div>

            {isOn("kyc_aml_notes") && (
              <Input
                label={t("aml_notes") || "AML notes"}
                value={kyc.kyc_aml_notes ?? ""}
                onChange={(e) => setKyc((p) => ({ ...p, kyc_aml_notes: e.target.value }))}
                required={isRequired("kyc_aml_notes")}
              />
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              {isOn("risk_level") && (
                <Select
                  label={t("risk_level") || "Risk level"}
                  value={client.risk_level}
                  onChange={(e) => setClient((p) => ({ ...p, risk_level: e.target.value as ClientCreatePayload["risk_level"] }))}
                  options={RISK_OPTIONS}
                  required={isRequired("risk_level")}
                />
              )}
              {isOn("risk_reason") && (
                <Input
                  label={t("risk_reason") || "Risk reason"}
                  value={client.risk_reason ?? ""}
                  onChange={(e) => setClient((p) => ({ ...p, risk_reason: e.target.value }))}
                  required={isRequired("risk_reason")}
                />
              )}
              {isOn("notes") && (
                <Input
                  label={t("notes") || "Notes"}
                  value={client.notes ?? ""}
                  onChange={(e) => setClient((p) => ({ ...p, notes: e.target.value }))}
                  required={isRequired("notes")}
                />
              )}
            </div>

            {isOn("is_blacklisted") && (
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <input
                    type="checkbox"
                    checked={Boolean(client.is_blacklisted)}
                    onChange={(e) =>
                      setClient((p) => ({
                        ...p,
                        is_blacklisted: e.target.checked,
                        blacklisted_reason: e.target.checked ? p.blacklisted_reason : "",
                      }))
                    }
                  />
                  {t("is_blacklisted") || "Blacklisted"}
                </label>

                {isOn("blacklisted_reason") && (
                  <Input
                    label={t("blacklisted_reason") || "Blacklist reason"}
                    value={client.blacklisted_reason ?? ""}
                    onChange={(e) => setClient((p) => ({ ...p, blacklisted_reason: e.target.value }))}
                    required={isRequired("blacklisted_reason")}
                    disabled={!client.is_blacklisted}
                  />
                )}
              </div>
            )}
          </div>
        </PartCard>
      )}

      {step === 5 && (
        <section className="bg-white dark:bg-[#0f1115] border dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3 text-sm">
          <h2 className="font-semibold text-sm sm:text-base">{t("client_guarantors_title") || "Guarantors for this applicant"}</h2>
          <ClientGuarantorsForm value={guarantors} onChange={setGuarantors} onRemove={handleRemoveGuarantor} />
        </section>
      )}

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" onClick={handleBack} className="border-current text-xs sm:text-sm" style={{ color: PRIMARY }}>
          {step === 1 ? t("cancel") || "Cancel" : t("back") || "Back"}
        </Button>

        <div className="flex gap-3">
          {step === 1 && (
            <>
              <Button
                type="button"
                variant="outline"
                className="border-current text-xs sm:text-sm"
                style={{ color: PRIMARY }}
                onClick={() => savePartA(false)}
                disabled={saving}
              >
                {t("client_save_applicant") || "Save applicant"}
              </Button>

              <Button
                type="button"
                onClick={() => savePartA(true)}
                disabled={!canContinueStep1 || saving}
                className="text-xs sm:text-sm"
                style={{ background: PRIMARY, color: "#fff" }}
              >
                {saving ? t("saving") || "Saving..." : t("client_next_household") || "Continue to household"}
              </Button>
            </>
          )}

          {step === 2 && (
            <Button
              type="button"
              onClick={() => savePartB(true)}
              disabled={saving}
              className="text-xs sm:text-sm"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {saving ? t("saving") || "Saving..." : t("client_next_employment") || "Continue to employment"}
            </Button>
          )}

          {step === 3 && (
            <Button
              type="button"
              onClick={() => savePartC(true)}
              disabled={saving}
              className="text-xs sm:text-sm"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {saving ? t("saving") || "Saving..." : t("client_next_kyc") || "Continue to KYC"}
            </Button>
          )}

          {step === 4 && (
            <Button
              type="button"
              onClick={() => savePartD(true)}
              disabled={saving}
              className="text-xs sm:text-sm"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {saving ? t("saving") || "Saving..." : t("client_next_guarantors") || "Continue to guarantors"}
            </Button>
          )}

          {step === 5 && (
            <Button
              type="button"
              onClick={finishRegistration}
              disabled={finishing}
              className="text-xs sm:text-sm"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {finishing ? t("saving") || "Saving..." : t("client_finish") || "Finish registration"}
            </Button>
          )}
        </div>
      </div>

      {status && <div className="text-sm text-emerald-600">{status}.</div>}
      {error && <div className="text-sm text-red-600">{error}.</div>}
    </div>
  );
}
