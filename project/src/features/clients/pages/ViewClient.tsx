import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getClient } from "../api";
import type { ClientDTO } from "../types";
import { computeClientCompletion } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

type Panel = "applicant" | "guarantors";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

function getRegistrationCompletion(r: ClientDTO): number | null {
  const maybe = (r as unknown as { registration_completion?: unknown }).registration_completion;
  return typeof maybe === "number" ? maybe : null;
}

export default function ViewClient() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n("common");
  const [panel, setPanel] = React.useState<Panel>("applicant");

  const clientQ = useQuery({
    queryKey: ["client", id],
    queryFn: () => getClient<ClientDTO>(id!),
    enabled: !!id,
    staleTime: 30_000,
  });

  if (!id) {
    return <div className="text-red-600 text-sm">{t("invalid_id") || "Invalid client ID"}</div>;
  }

  if (clientQ.isLoading || !clientQ.data) return <div>{t("loading") || "Loading..."}</div>;

  if (clientQ.isError) {
    return <div className="text-sm text-red-600">{t("load_failed") || "Load failed"}.</div>;
  }

  const data = clientQ.data;

  const completionRaw = getRegistrationCompletion(data) ?? computeClientCompletion(data);
  const completion = Math.max(0, Math.min(100, Math.round(completionRaw || 0)));

  const registrationStatus = completion < 40 ? "DRAFT" : completion < 90 ? "PARTIAL" : "COMPLETE";

  const statusLabel =
    registrationStatus === "COMPLETE"
      ? t("client_status_complete") || "Complete"
      : registrationStatus === "PARTIAL"
      ? t("client_status_partial") || "Partial"
      : t("client_status_draft") || "Draft";

  const statusColorClass =
    registrationStatus === "COMPLETE"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-700"
      : registrationStatus === "PARTIAL"
      ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-700"
      : "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700";

  const name =
    data.client_type === "PERSON"
      ? [data.first_name, data.second_name, data.last_name].filter(Boolean).join(" ") || "—"
      : data.business_name ?? "—";

  const initials =
    (data.client_type === "PERSON"
      ? [data.first_name, data.second_name, data.last_name]
          .filter(Boolean)
          .map((x) => x.trim()[0]?.toUpperCase())
          .join("")
          .slice(0, 2)
      : (data.business_name ?? "").trim().slice(0, 2).toUpperCase()) || "C";

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-sm">
      <div className="bg-white dark:bg-[#0f1115] border dark:border-gray-700 rounded-xl p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 grid place-items-center shrink-0">
            {data.profile_image_url ? (
              <img src={data.profile_image_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{initials}</span>
            )}
          </div>

          <div className="min-w-0">
            <div className="text-xs uppercase text-gray-500">{t("client") || "Client"}</div>
            <h1 className="text-lg sm:text-xl font-semibold truncate">{name}</h1>
            <div className="text-xs sm:text-sm text-gray-500 truncate">
              {data.phone} • {data.email ?? "—"}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs sm:text-[13px]">
              <div className="flex items-center gap-2">
                <div className="w-24 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700/80 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${completion}%`, background: PRIMARY }} />
                </div>
                <span className="text-gray-600 dark:text-gray-300">
                  {completion}% {t("client_registration_complete") || "complete"}
                </span>
              </div>

              <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-medium ${statusColorClass}`}>
                {statusLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <Link to={`/clients/${data.id}/edit`} className="self-start sm:self-auto">
            <Button variant="outline" className="border-current text-xs sm:text-sm" style={{ color: PRIMARY }}>
              {t("edit") || "Edit"}
            </Button>
          </Link>

          <Link
            to={`/clients/${data.id}/kyc`}
            className="self-start sm:self-auto text-xs sm:text-sm underline text-gray-600 dark:text-gray-300"
          >
            {t("client_open_kyc") || "Open KYC profile"}
          </Link>
        </div>
      </div>

      {panel === "applicant" && (
        <div className="space-y-5">
          <Section title={t("client_view_basic") || "Applicant basics & contacts"}>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <Info label={t("client_type") || "Client type"} value={data.client_type} />
              <Info label="NIDA" value={data.nida_id ?? "—"} />
              <Info label={t("gender") || "Gender"} value={data.gender ?? "—"} />
              <Info label={t("phone") || "Phone"} value={data.phone} />
              <Info label={t("alt_phone") || "Alt phone"} value={data.alt_phone ?? "—"} />
              <Info label={t("whatsapp_phone") || "WhatsApp"} value={data.whatsapp_phone ?? "—"} />
              <Info label={t("email") || "Email"} value={data.email ?? "—"} />
            </div>
          </Section>

          <Section title={t("client_view_household") || "Household & emergency contacts"}>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <Info label={t("marital_status") || "Marital status"} value={data.marital_status ?? "—"} />
              <Info label={t("dependants_count") || "Dependants"} value={data.dependants_count ?? "—"} />
              <Info label={t("household_size") || "Household size"} value={data.household_size ?? "—"} />
              <Info label={t("is_home_owned") || "Home owned"} value={data.is_home_owned ? "Yes" : "No"} />
              <Info label={t("emergency_contact_name") || "Emergency contact name"} value={data.emergency_contact_name ?? "—"} />
              <Info label={t("emergency_contact_phone") || "Emergency contact phone"} value={data.emergency_contact_phone ?? "—"} />
              <Info label={t("emergency_contact_relationship") || "Relationship to client"} value={data.emergency_contact_relationship ?? "—"} />
            </div>
          </Section>

          <Section title={t("client_view_employment") || "Employment / business & income"}>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <Info label={t("monthly_income") || "Monthly income"} value={data.monthly_income ?? "—"} />
              <Info label={t("monthly_expenses") || "Monthly expenses"} value={data.monthly_expenses ?? "—"} />
              <Info label={t("employment_type") || "Employment type"} value={data.employment_type ?? "—"} />
              <Info label={t("employer_name") || "Employer"} value={data.employer_name ?? "—"} />
              <Info label={t("job_title") || "Job title"} value={data.job_title ?? "—"} />
              <Info label={t("employment_duration_months") || "Employment duration (months)"} value={data.employment_duration_months ?? "—"} />
              <Info label={t("business_type") || "Business type"} value={data.business_type ?? "—"} />
              <Info label={t("business_location_description") || "Business location"} value={data.business_location_description ?? "—"} />
              <Info label={t("years_in_business") || "Years in business"} value={data.years_in_business ?? "—"} />
            </div>
          </Section>

          <Section title={t("client_view_address") || "Address & place of residence"}>
            <div className="grid sm:grid-cols-4 gap-3 text-sm">
              <Info label={t("address_line1") || "Address"} value={data.address_line1 ?? "—"} />
              <Info label={t("ward") || "Ward"} value={data.ward ?? "—"} />
              <Info label={t("district") || "District"} value={data.district ?? "—"} />
              <Info label={t("region") || "Region"} value={data.region ?? "—"} />
              <Info label={t("country") || "Country"} value={data.country ?? "—"} />
              <Info label={t("date_of_birth") || "Date of birth"} value={data.date_of_birth ?? "—"} />
            </div>
          </Section>

          <Section title={t("client_view_risk") || "Risk, status & other details"}>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <Info label={t("risk_level") || "Risk level"} value={data.risk_level} />
              <Info label={t("is_blacklisted") || "Blacklisted"} value={data.is_blacklisted ? "Yes" : "No"} />
              <Info label={t("blacklisted_at") || "Blacklisted at"} value={data.blacklisted_at ?? "—"} />
              <Info label={t("blacklisted_reason") || "Blacklist reason"} value={data.blacklisted_reason ?? "—"} />
              <Info label={t("risk_reason") || "Risk reason"} value={data.risk_reason ?? "—"} />
              <Info label={t("notes") || "Notes"} value={data.notes ?? "—"} />
            </div>
          </Section>
        </div>
      )}

      {panel === "guarantors" && (
        <div className="bg-white dark:bg-[#0f1115] border dark:border-gray-700 rounded-xl p-4 shadow-sm space-y-2">
          <h2 className="font-semibold text-sm sm:text-base">{t("client_view_guarantors") || "Guarantors for this applicant"}</h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            {t("client_view_guarantors_empty") ||
              "Guarantor records are not yet linked to this client. They will appear here once the loans/guarantors module is connected."}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          className={`text-xs sm:text-sm border-current ${panel === "applicant" ? "text-white" : "bg-transparent"}`}
          style={panel === "applicant" ? { background: PRIMARY, color: "#fff" } : { color: PRIMARY }}
          onClick={() => setPanel("applicant")}
        >
          {t("client_tab_applicant") || "Applicant"}
        </Button>

        <Button
          type="button"
          className={`text-xs sm:text-sm border-current ${panel === "guarantors" ? "text-white" : "bg-transparent"}`}
          style={panel === "guarantors" ? { background: PRIMARY, color: "#fff" } : { color: PRIMARY }}
          onClick={() => setPanel("guarantors")}
        >
          {t("client_tab_guarantors") || "Guarantors"}
        </Button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white dark:bg-[#0f1115] border dark:border-gray-700 rounded-xl p-4 shadow-sm">
      <h2 className="font-semibold mb-3 text-sm sm:text-base">{title}</h2>
      {children}
    </section>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
      <div className="text-sm">{value}</div>
    </div>
  );
}
