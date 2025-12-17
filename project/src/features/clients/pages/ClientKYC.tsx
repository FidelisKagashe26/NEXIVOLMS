import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getClient, upsertClientKYC } from "../api";
import type { ClientDTO, ClientKYCUpsert, KYCProfilePayload, EducationLevel } from "../types";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

type ClientWithKYC = ClientDTO & {
  kyc_profile?: Partial<KYCProfilePayload> | null;
};

const EDUCATION_OPTIONS: Array<{ value: EducationLevel | ""; label: string }> = [
  { value: "", label: "—" },
  { value: "NONE", label: "None" },
  { value: "PRIMARY", label: "Primary" },
  { value: "SECONDARY", label: "Secondary" },
  { value: "VOCATIONAL", label: "Vocational" },
  { value: "DIPLOMA", label: "Diploma" },
  { value: "BACHELOR", label: "Bachelor" },
  { value: "MASTERS", label: "Masters" },
  { value: "PHD", label: "PhD" },
];

export default function ClientKYC() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n("common");
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["client", id],
    queryFn: () => getClient<ClientDTO>(id!),
    enabled: !!id,
    staleTime: 30_000,
  });

  const upsertMut = useMutation({
    mutationFn: (payload: ClientKYCUpsert) => upsertClientKYC(id!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["client", id] });
    },
  });

  if (!id) {
    return (
      <div className="text-red-600 text-sm">
        {t("invalid_id") || "Invalid client ID"}
      </div>
    );
  }

  if (isLoading || !data) return <div>{t("loading") || "Loading…"}</div>;

  if (isError) {
    return (
      <div className="text-sm text-red-600">
        {t("load_failed") || "Load failed"}.
      </div>
    );
  }

  const displayName =
    data.client_type === "PERSON"
      ? [data.first_name, data.second_name, data.last_name].filter(Boolean).join(" ")
      : data.business_name;

  const withKyc = data as ClientWithKYC;
  const existingKyc: Partial<KYCProfilePayload> = withKyc.kyc_profile ?? {};

  const onSubmitKycProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const education = String(fd.get("education_level") || "").trim();
    const education_level = (education || undefined) as KYCProfilePayload["education_level"];

    const kyc: KYCProfilePayload = {
      bank_name: String(fd.get("bank_name") || "").trim() || undefined,
      account_name: String(fd.get("account_name") || "").trim() || undefined,
      account_number: String(fd.get("account_number") || "").trim() || undefined,
      post_code: String(fd.get("post_code") || "").trim() || undefined,
      postal_address: String(fd.get("postal_address") || "").trim() || undefined,
      occupation: String(fd.get("occupation") || "").trim() || undefined,
      education_level,
    };

    const payload: ClientKYCUpsert = { kyc_profile: kyc };
    upsertMut.mutate(payload);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold">
            {t("kyc") || "KYC"} — {displayName || "—"}
          </h1>
          <div className="text-xs text-gray-500">
            {t("client") || "Client"} ID: {id}
          </div>
        </div>

        <Link to={`/clients/${id}`}>
          <Button
            variant="outline"
            className="border-current text-xs sm:text-sm"
            style={{ color: PRIMARY }}
          >
            {t("back") || "Back"}
          </Button>
        </Link>
      </div>

      <div className="border rounded-xl p-4 bg-white dark:bg-[#0f1115] dark:border-gray-800">
        <h2 className="font-medium mb-2">{t("kyc_profile") || "KYC Profile"}</h2>

        <form onSubmit={onSubmitKycProfile} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field
            name="bank_name"
            label={t("bank_name") || "Bank Name"}
            defaultValue={existingKyc.bank_name ?? ""}
          />
          <Field
            name="account_name"
            label={t("account_name") || "Account Name"}
            defaultValue={existingKyc.account_name ?? ""}
          />
          <Field
            name="account_number"
            label={t("account_number") || "Account Number"}
            defaultValue={existingKyc.account_number ?? ""}
          />
          <Field
            name="post_code"
            label={t("post_code") || "Post Code"}
            defaultValue={existingKyc.post_code ?? ""}
          />
          <Field
            name="postal_address"
            label={t("postal_address") || "Postal Address"}
            defaultValue={existingKyc.postal_address ?? ""}
          />

          <label className="block">
            <span className="block text-sm mb-1">
              {t("education_level") || "Education Level"}
            </span>
            <select
              name="education_level"
              defaultValue={(existingKyc.education_level as string) ?? ""}
              className="w-full border rounded px-3 py-2 bg-transparent"
            >
              {EDUCATION_OPTIONS.map((o) => (
                <option key={`${o.value}`} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <Field
            name="occupation"
            label={t("occupation") || "Occupation"}
            defaultValue={existingKyc.occupation ?? ""}
          />

          <div className="md:col-span-2 flex items-center gap-2">
            <Button
              type="submit"
              disabled={upsertMut.isPending}
              className="text-xs sm:text-sm"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {upsertMut.isPending ? t("saving") || "Saving…" : t("save") || "Save"}
            </Button>

            {upsertMut.isSuccess && (
              <span className="text-xs text-emerald-700 dark:text-emerald-300">
                {t("saved") || "Saved"}
              </span>
            )}

            {upsertMut.isError && (
              <span className="text-xs text-red-600">{t("save_failed") || "Save failed"}</span>
            )}
          </div>
        </form>
      </div>

      <div className="border rounded-xl p-4 bg-white dark:bg-[#0f1115] dark:border-gray-800">
        <h2 className="font-medium mb-1">{t("kyc_docs_hint_title") || "IDs & documents"}</h2>
        <p className="text-xs text-gray-600 dark:text-gray-300">
          {t("kyc_docs_hint") ||
            "ID photos/signatures are managed in the Edit Client page (Part D). This page focuses on the KYC profile fields."}
        </p>
        <div className="mt-3">
          <Link to={`/clients/${id}/edit`} className="underline text-sm">
            {t("edit") || "Edit"} →{" "}
            {t("client_part_d_title") || "Part D: KYC, banking, IDs & risk"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm mb-1">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        className="w-full border rounded px-3 py-2 bg-transparent"
      />
    </label>
  );
}
