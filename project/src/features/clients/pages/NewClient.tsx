import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createClient, upsertClientKYC } from "../api";
import type { ClientCreate, ClientKYCUpsert, ClientDTO, KYCProfilePayload } from "../types";
import { computeClientCompletion } from "../types";

import ClientBasicsForm from "../components/ClientBasicsForm";
import ClientHouseholdForm from "../components/ClientHouseholdForm";
import ClientEmploymentBusinessForm from "../components/ClientEmploymentBusinessForm";
import ClientGuarantorsForm, { GuarantorDraft } from "../components/ClientGuarantorsForm";

import { Input } from "../../../components/ui/Input";
import { Select, type Option } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";

type Step = 1 | 2;

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const defaultsClient: ClientCreate = {
  client_type: "PERSON",
  first_name: "",
  second_name: "",
  last_name: "",
  business_name: "",
  gender: null,

  phone: "",
  alt_phone: "",
  whatsapp_phone: "",
  email: "",

  nida_id: "",
  tin: "",
  date_of_birth: "",

  monthly_income: "",
  monthly_expenses: "",

  address_line1: "",
  ward: "",
  district: "",
  region: "",
  country: "Tanzania",

  risk_level: "LOW",
  risk_reason: "",
  is_blacklisted: false,
  blacklisted_at: "",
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
  remove_profile_image: false,
};

const defaultsDocs: ClientKYCUpsert = {
  kyc_profile: {},
  government_ids: [],
};

const DRAFT_KEY = "client_new_draft_v2";

function saveDraftToLocal(client: ClientCreate, docs: ClientKYCUpsert, guarantors: GuarantorDraft[]) {
  try {
    const payload = { client, docs, guarantors, saved_at: Date.now() };
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

function loadDraftFromLocal():
  | { client?: Partial<ClientCreate>; docs?: Partial<ClientKYCUpsert>; guarantors?: GuarantorDraft[] }
  | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      client?: Partial<ClientCreate>;
      docs?: Partial<ClientKYCUpsert>;
      guarantors?: GuarantorDraft[];
      saved_at?: number;
    };

    if (parsed.saved_at && Date.now() - parsed.saved_at > 30 * 24 * 3600 * 1000) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

type PartCardProps = {
  title: string;
  saveLabel: string;
  children: React.ReactNode;
  onSave(): void;
};

function PartCard({ title, saveLabel, children, onSave }: PartCardProps) {
  return (
    <section className="bg-white dark:bg-[#0f1115] border dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-sm sm:text-base">{title}</h2>
        <Button type="button" variant="outline" className="text-xs sm:text-sm border-current" onClick={onSave}>
          {saveLabel}
        </Button>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

// IMPORTANT: Option.value lazima iwe string (no undefined)
const EDU_OPTIONS: Option[] = [
  { value: "", label: "—" },
  { value: "PRIMARY", label: "Primary" },
  { value: "SECONDARY", label: "Secondary" },
  { value: "VOCATIONAL", label: "Vocational" },
  { value: "DIPLOMA", label: "Diploma" },
  { value: "BACHELOR", label: "Bachelor" },
  { value: "MASTERS", label: "Masters" },
  { value: "PHD", label: "PhD" },
];

function hasAnyKycProfile(kyc?: Partial<KYCProfilePayload> | null) {
  if (!kyc) return false;
  return Object.values(kyc).some((v) => v !== undefined && v !== null && String(v).trim() !== "");
}

export default function NewClient() {
  const nav = useNavigate();
  const { t } = useI18n("common");

  const [step, setStep] = React.useState<Step>(1);
  const [c, setC] = React.useState<ClientCreate>(defaultsClient);
  const [d, setD] = React.useState<ClientKYCUpsert>(defaultsDocs);
  const [guarantors, setGuarantors] = React.useState<GuarantorDraft[]>([]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const draft = loadDraftFromLocal();
    if (!draft) return;

    if (draft.client) setC((prev) => ({ ...prev, ...draft.client }));

    if (draft.docs) {
      setD((prev) => ({
        ...prev,
        ...draft.docs,
        kyc_profile: { ...(prev.kyc_profile || {}), ...(draft.docs!.kyc_profile || {}) },
        government_ids: draft.docs!.government_ids ?? prev.government_ids,
      }));
    }

    if (draft.guarantors) setGuarantors(draft.guarantors);
  }, []);

  const mutCreate = useMutation({
    mutationFn: async () => {
      const client = await createClient(c);

      const shouldSendKyc = hasAnyKycProfile(d.kyc_profile);
      if (shouldSendKyc) {
        // keep government_ids empty on create (uploads done later in Part D)
        await upsertClientKYC(client.id, { kyc_profile: d.kyc_profile ?? {}, government_ids: [] });
      }

      return client;
    },
    onSuccess: () => {
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      nav("/clients", { replace: true });
    },
  });

  const isPerson = c.client_type === "PERSON";
  const hasPhone = !!c.phone?.trim();
  const hasName = isPerson ? !!c.first_name?.trim() && !!c.last_name?.trim() : !!c.business_name?.trim();
  const canGoNext = hasPhone && hasName;

  const handleSavePart = () => saveDraftToLocal(c, d, guarantors);

  const handleNext = () => {
    if (!canGoNext) return;
    handleSavePart();
    setStep(2);
  };

  const handleBack = () => {
    if (step === 1) nav("/clients");
    else setStep(1);
  };

  const handleSubmitAll = () => {
    handleSavePart();
    mutCreate.mutate();
  };

  const completion = computeClientCompletion(c as unknown as ClientDTO);
  const saveSectionLabel = (t("client_save_section") || "Save this section") as string;

  const setKyc = (patch: Partial<KYCProfilePayload>) => {
    setD((prev) => ({ ...prev, kyc_profile: { ...(prev.kyc_profile ?? {}), ...patch } }));
  };

  const kyc = d.kyc_profile ?? {};

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* header + progress (unchanged) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-lg sm:text-xl font-semibold">
            {step === 1 ? t("client_step_applicant") || "Applicant" : t("client_step_guarantors") || "Guarantors"}
          </h1>

          <div className="flex items-center gap-3 ml-auto">
            {[1, 2].map((s) => {
              const disabled = s === 2 && !canGoNext;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => !disabled && setStep(s as Step)}
                  disabled={disabled}
                  className={disabled ? "opacity-50 cursor-not-allowed" : ""}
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
            <div className="h-full rounded-full" style={{ width: `${completion}%`, background: PRIMARY }} />
          </div>
          <span className="font-medium">{completion}%</span>
        </div>

        {!canGoNext && step === 1 && (
          <div className="text-xs text-amber-700 dark:text-amber-300">
            {t("fill_required") || "Fill required fields: phone + (first & last name) or business name."}
          </div>
        )}
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <PartCard title={t("client_part_a_title") || "Part A: Applicant basics & contacts"} saveLabel={saveSectionLabel} onSave={handleSavePart}>
            <ClientBasicsForm value={c} onChange={setC} />
          </PartCard>

          <PartCard title={t("client_part_b_title") || "Part B: Household & emergency contacts"} saveLabel={saveSectionLabel} onSave={handleSavePart}>
            <ClientHouseholdForm value={c} onChange={setC} />
          </PartCard>

          <PartCard title={t("client_part_c_title") || "Part C: Employment / business & income"} saveLabel={saveSectionLabel} onSave={handleSavePart}>
            <ClientEmploymentBusinessForm value={c} onChange={setC} />
          </PartCard>

          <PartCard title={t("client_part_d_title") || "Part D: KYC (profile only)"} saveLabel={saveSectionLabel} onSave={handleSavePart}>
            <div className="space-y-3">
              <div className="text-xs text-gray-600 dark:text-gray-300">
                {t("kyc_newclient_hint") || "ID photos/signatures will be added after creating the client (Edit Client → Part D)."}
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <Input label={t("bank_name") || "Bank name"} value={kyc.bank_name ?? ""} onChange={(e) => setKyc({ bank_name: e.target.value })} />
                <Input label={t("account_name") || "Account name"} value={kyc.account_name ?? ""} onChange={(e) => setKyc({ account_name: e.target.value })} />
                <Input label={t("account_number") || "Account number"} value={kyc.account_number ?? ""} onChange={(e) => setKyc({ account_number: e.target.value })} />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <Input label={t("postal_address") || "Postal address"} value={kyc.postal_address ?? ""} onChange={(e) => setKyc({ postal_address: e.target.value })} />
                <Input label={t("post_code") || "Post code"} value={kyc.post_code ?? ""} onChange={(e) => setKyc({ post_code: e.target.value })} />
                <Select
                  label={t("education_level") || "Education level"}
                  value={(kyc.education_level as string) ?? ""}
                  onChange={(e) =>
                    setKyc({
                      education_level: e.target.value ? (e.target.value as KYCProfilePayload["education_level"]) : undefined,
                    })
                  }
                  options={EDU_OPTIONS}
                />
              </div>

              <Input label={t("occupation") || "Occupation"} value={kyc.occupation ?? ""} onChange={(e) => setKyc({ occupation: e.target.value })} />
            </div>
          </PartCard>
        </div>
      )}

      {step === 2 && (
        <section className="bg-white dark:bg-[#0f1115] border dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3 text-sm">
          <h2 className="font-semibold text-sm sm:text-base">{t("client_guarantors_title") || "Guarantors for this applicant"}</h2>
          <ClientGuarantorsForm value={guarantors} onChange={setGuarantors} />
        </section>
      )}

      <div className="flex justify-between items-center pt-2">
        <Button variant="outline" onClick={handleBack} className="border-current text-xs sm:text-sm" style={{ color: PRIMARY }}>
          {step === 1 ? t("cancel") || "Cancel" : t("client_back_to_applicant") || "Back to applicant"}
        </Button>

        <div className="flex gap-3">
          {step === 1 && (
            <>
              <Button type="button" variant="outline" className="border-current text-xs sm:text-sm" style={{ color: PRIMARY }} onClick={handleSavePart}>
                {t("client_save_applicant") || "Save applicant"}
              </Button>

              <Button type="button" onClick={handleNext} disabled={!canGoNext} className="text-xs sm:text-sm" style={{ background: PRIMARY, color: "#fff" }}>
                {t("client_next_guarantors") || "Continue to guarantors"}
              </Button>
            </>
          )}

          {step === 2 && (
            <Button type="button" onClick={handleSubmitAll} disabled={mutCreate.isPending} className="text-xs sm:text-sm" style={{ background: PRIMARY, color: "#fff" }}>
              {mutCreate.isPending ? t("saving") || "Saving…" : t("client_save_applicant_and_guarantors") || "Save applicant and guarantors"}
            </Button>
          )}
        </div>
      </div>

      {mutCreate.isError && <div className="text-sm text-red-600">{t("save_failed") || "Save failed"}.</div>}
    </div>
  );
}
