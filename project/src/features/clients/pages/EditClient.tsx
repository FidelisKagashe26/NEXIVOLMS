import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getClient, updateClient, upsertClientKYC, listGovernmentIDs } from "../api";

import type { ClientCreate, ClientDTO, ClientKYCUpsert, GovernmentIDDTO } from "../types";
import { computeClientCompletion } from "../types";

import ClientBasicsForm from "../components/ClientBasicsForm";
import ClientHouseholdForm from "../components/ClientHouseholdForm";
import ClientEmploymentBusinessForm from "../components/ClientEmploymentBusinessForm";
import ClientDocumentsForm from "../components/ClientDocumentsForm";
import ClientGuarantorsForm, { GuarantorDraft } from "../components/ClientGuarantorsForm";
import { useI18n } from "@/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

type Step = 1 | 2;

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const clientDefaults: ClientCreate = {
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
          className="text-xs sm:text-sm border-current disabled:opacity-50"
          onClick={onSave}
          disabled={!!saving}
        >
          {saveLabel}
        </Button>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export default function EditClient() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { t } = useI18n("common");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["client", id],
    queryFn: () => getClient<ClientDTO>(id!),
    enabled: !!id,
    staleTime: 30_000,
  });

  const govIdsQ = useQuery<GovernmentIDDTO[]>({
    queryKey: ["government-ids", { client: id }],
    queryFn: () => listGovernmentIDs({ client: id! }),
    enabled: !!id,
    staleTime: 30_000,
  });

  const [step, setStep] = React.useState<Step>(1);
  const [c, setC] = React.useState<ClientCreate>(clientDefaults);
  const [d, setD] = React.useState<ClientKYCUpsert>({
    kyc_profile: {},
    government_ids: [],
  });
  const [guarantors, setGuarantors] = React.useState<GuarantorDraft[]>([]);
  const [savedTick, setSavedTick] = React.useState<number>(0);

  React.useEffect(() => {
    if (!data) return;

    setC({
      ...clientDefaults,
      client_type: data.client_type,
      first_name: data.first_name ?? "",
      second_name: data.second_name ?? "",
      last_name: data.last_name ?? "",
      business_name: data.business_name ?? "",
      gender: data.gender ?? null,

      phone: data.phone,
      alt_phone: data.alt_phone ?? "",
      whatsapp_phone: data.whatsapp_phone ?? "",
      email: data.email ?? "",

      nida_id: data.nida_id ?? "",
      tin: data.tin ?? "",
      date_of_birth: data.date_of_birth ?? "",

      monthly_income: data.monthly_income ?? "",
      monthly_expenses: data.monthly_expenses ?? "",

      address_line1: data.address_line1 ?? "",
      ward: data.ward ?? "",
      district: data.district ?? "",
      region: data.region ?? "",
      country: data.country ?? "Tanzania",

      risk_level: data.risk_level,
      risk_reason: data.risk_reason ?? "",
      is_blacklisted: !!data.is_blacklisted,
      blacklisted_at: data.blacklisted_at ?? "",
      blacklisted_reason: data.blacklisted_reason ?? "",
      is_active: !!data.is_active,
      notes: data.notes ?? "",

      marital_status: data.marital_status ?? null,
      dependants_count: data.dependants_count ?? 0,
      household_size: data.household_size ?? 0,
      is_home_owned: !!data.is_home_owned,

      emergency_contact_name: data.emergency_contact_name ?? "",
      emergency_contact_phone: data.emergency_contact_phone ?? "",
      emergency_contact_relationship: data.emergency_contact_relationship ?? "",

      employment_type: data.employment_type ?? null,
      employer_name: data.employer_name ?? "",
      job_title: data.job_title ?? "",
      employment_duration_months: data.employment_duration_months ?? null,
      business_type: data.business_type ?? "",
      business_location_description: data.business_location_description ?? "",
      years_in_business: data.years_in_business ?? null,

      branch: data.branch ?? null,

      profile_image: null,
      remove_profile_image: false,
    });

    setD({
      kyc_profile: data.kyc_profile ?? {},
      government_ids: (data.government_ids ?? []).map((g) => ({
        id_type: g.id_type,
        id_number: g.id_number,
        is_primary: g.is_primary,
      })),
    });
  }, [data]);

  const mut = useMutation({
    mutationFn: async () => {
      if (!id) return;

      await updateClient(id, c);

      // TEXT-ONLY upsert (safe hata ikiwa empty)
      await upsertClientKYC(id, d);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["client", id] });
      await qc.invalidateQueries({ queryKey: ["government-ids", { client: id }] });
      setSavedTick((x) => x + 1);
    },
  });

  if (!id) {
    return (
      <div className="text-red-600 text-sm">
        {t("invalid_id") || "Invalid client ID"}
      </div>
    );
  }

  if (isLoading || !data) return <div>{t("loading") || "Loading..."}</div>;

  if (isError) {
    return (
      <div className="text-sm text-red-600">
        {t("load_failed") || "Load failed"}.
      </div>
    );
  }

  const handleBack = () => {
    if (step === 1) nav("/clients");
    else setStep(1);
  };

  const saveSectionLabel = (t("client_save_section") || "Save this section") as string;

  // UI-only completion (draft -> cast)
  const completion = computeClientCompletion(c as unknown as ClientDTO);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-lg sm:text-xl font-semibold">
            {t("edit_client") || "Edit applicant"}
          </h1>

          <div className="flex items-center gap-3 ml-auto">
            {[1, 2].map((s) => (
              <button key={s} type="button" onClick={() => setStep(s as Step)}>
                <div
                  className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center border text-xs sm:text-sm ${
                    step === s
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-300 bg-transparent"
                  }`}
                  style={{
                    background: step === s ? PRIMARY : "transparent",
                    borderColor: step === s ? PRIMARY : "rgba(148,163,184,0.7)",
                  }}
                >
                  {s}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          <span className="whitespace-nowrap">
            {t("client_registration_progress") || "Registration progress"}
          </span>
          <div className="flex-1 max-w-xs h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${completion}%`, background: PRIMARY }} />
          </div>
          <span className="font-medium">{completion}%</span>
          {!!savedTick && !mut.isPending && !mut.isError && (
            <span className="text-xs text-emerald-700 dark:text-emerald-300">
              {t("saved") || "Saved"}
            </span>
          )}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <PartCard
            title={t("client_part_a_title") || "Part A: Applicant basics & contacts"}
            saveLabel={mut.isPending ? ((t("saving") as string) || "Saving…") : saveSectionLabel}
            onSave={() => mut.mutate()}
            saving={mut.isPending}
          >
            <ClientBasicsForm value={c} onChange={setC} initialImageUrl={data.profile_image_url ?? null} />
          </PartCard>

          <PartCard
            title={t("client_part_b_title") || "Part B: Household & emergency contacts"}
            saveLabel={mut.isPending ? ((t("saving") as string) || "Saving…") : saveSectionLabel}
            onSave={() => mut.mutate()}
            saving={mut.isPending}
          >
            <ClientHouseholdForm value={c} onChange={setC} />
          </PartCard>

          <PartCard
            title={t("client_part_c_title") || "Part C: Employment / business & income"}
            saveLabel={mut.isPending ? ((t("saving") as string) || "Saving…") : saveSectionLabel}
            onSave={() => mut.mutate()}
            saving={mut.isPending}
          >
            <ClientEmploymentBusinessForm value={c} onChange={setC} />
          </PartCard>

          <PartCard
            title={t("client_part_d_title") || "Part D: KYC, banking, IDs & risk"}
            saveLabel={mut.isPending ? ((t("saving") as string) || "Saving…") : saveSectionLabel}
            onSave={() => mut.mutate()}
            saving={mut.isPending}
          >
            <ClientDocumentsForm
              value={d}
              onChange={setD}
              clientId={id}
              existingGovernmentIDs={govIdsQ.data ?? []}
              onGovernmentIDsChanged={() => govIdsQ.refetch()}
            />
          </PartCard>
        </div>
      )}

      {step === 2 && (
        <section className="bg-white dark:bg-[#0f1115] border dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3 text-sm">
          <h2 className="font-semibold text-sm sm:text-base">
            {t("client_guarantors_title") || "Guarantors for this applicant"}
          </h2>

          <ClientGuarantorsForm value={guarantors} onChange={setGuarantors} />

          <div className="flex justify-end pt-2 border-t border-dashed border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              onClick={() => mut.mutate()}
              disabled={mut.isPending}
              className="text-xs sm:text-sm"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {mut.isPending
                ? (t("saving") as string) || "Saving…"
                : (t("save") as string) || "Save changes"}
            </Button>
          </div>
        </section>
      )}

      <div className="flex justify-between items-center pt-2">
        <Button
          variant="outline"
          onClick={handleBack}
          className="border-current text-xs sm:text-sm"
          style={{ color: PRIMARY }}
        >
          {step === 1 ? t("cancel") || "Cancel" : t("client_back_to_applicant") || "Back to applicant"}
        </Button>

        {step === 1 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => mut.mutate()}
            disabled={mut.isPending}
            className="border-current text-xs sm:text-sm"
            style={{ color: PRIMARY }}
          >
            {mut.isPending
              ? t("saving") || "Saving…"
              : t("client_save_applicant") || "Save applicant"}
          </Button>
        )}
      </div>

      {mut.isError && (
        <div className="text-sm text-red-600">{t("save_failed") || "Save failed"}.</div>
      )}
    </div>
  );
}
