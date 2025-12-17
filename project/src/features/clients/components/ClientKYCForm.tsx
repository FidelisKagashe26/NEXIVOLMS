import React, { useEffect } from "react";
import type {
  ClientKYCUpsert,
  KYCProfilePayload,
  GovernmentIDType,
  GovernmentIDTextPayload,
  EducationLevel,
} from "../types";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { useI18n } from "@/i18n/useI18n";

type Props = {
  value: ClientKYCUpsert;
  onChange(next: ClientKYCUpsert): void;

  /** Backward-compat: ukiweka NIDA, tunaweza ku-seed ID ya kwanza */
  seededNida?: string | null;
};

const edu: { value: EducationLevel | ""; label: string }[] = [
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

const idTypeOptions: { value: GovernmentIDType; label: string }[] = [
  { value: "NIDA", label: "NIDA" },
  { value: "PASSPORT", label: "Passport" },
  { value: "DRIVING_LICENSE", label: "Driving License" },
  { value: "VOTER_ID", label: "Voter ID" },
];

export default function ClientKYCForm({ value, onChange, seededNida }: Props) {
  const { t } = useI18n("common");

  const kyc = value.kyc_profile ?? {};
  const ids = value.government_ids ?? [];

  const setKYC = (patch: Partial<KYCProfilePayload>) => {
    onChange({
      ...value,
      kyc_profile: { ...(value.kyc_profile ?? {}), ...patch },
    });
  };

  const setIDs = (next: GovernmentIDTextPayload[]) => {
    onChange({ ...value, government_ids: next });
  };

  // Optional seed for NIDA
  useEffect(() => {
    if (!seededNida) return;
    if ((value.government_ids ?? []).length) return;

    setIDs([{ id_type: "NIDA", id_number: String(seededNida), is_primary: true }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seededNida]);

  const addID = () => {
    setIDs([
      ...ids,
      { id_type: "NIDA", id_number: "", is_primary: ids.length === 0 },
    ]);
  };

  const updateID = (i: number, patch: Partial<GovernmentIDTextPayload>) => {
    const next = [...ids];
    next[i] = { ...next[i], ...patch };
    setIDs(next);
  };

  const setPrimary = (i: number, isPrimary: boolean) => {
    const next = ids.map((g, idx) => ({
      ...g,
      is_primary: idx === i ? isPrimary : false,
    }));
    if (next.length && !next.some((x) => x.is_primary)) {
      next[0] = { ...next[0], is_primary: true };
    }
    setIDs(next);
  };

  const removeID = (i: number) => {
    const next = ids.filter((_, idx) => idx !== i);
    if (next.length && !next.some((x) => x.is_primary)) {
      next[0] = { ...next[0], is_primary: true };
    }
    setIDs(next);
  };

  return (
    <div className="space-y-6">
      {/* KYC Profile */}
      <div className="space-y-3">
        <div className="font-semibold text-sm">
          {t("kyc_profile") || "KYC Profile"}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            label={t("bank_name") || "Bank name"}
            value={kyc.bank_name ?? ""}
            onChange={(e) => setKYC({ bank_name: e.target.value })}
          />
          <Input
            label={t("account_name") || "Account name"}
            value={kyc.account_name ?? ""}
            onChange={(e) => setKYC({ account_name: e.target.value })}
          />
          <Input
            label={t("account_number") || "Account number"}
            value={kyc.account_number ?? ""}
            onChange={(e) => setKYC({ account_number: e.target.value })}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            label={t("postal_address") || "Postal address"}
            value={kyc.postal_address ?? ""}
            onChange={(e) => setKYC({ postal_address: e.target.value })}
          />
          <Input
            label={t("post_code") || "Post code"}
            value={kyc.post_code ?? ""}
            onChange={(e) => setKYC({ post_code: e.target.value })}
          />
          <Select
            label={t("education_level") || "Education level"}
            value={(kyc.education_level as string) ?? ""}
            onChange={(e) =>
              setKYC({
                education_level: (e.target.value || undefined) as KYCProfilePayload["education_level"],
              })
            }
            options={edu}
          />
        </div>

        <Input
          label={t("occupation") || "Occupation"}
          value={kyc.occupation ?? ""}
          onChange={(e) => setKYC({ occupation: e.target.value })}
        />

        {/* Enhanced KYC fields (if you use them) */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label={t("source_of_funds") || "Source of funds"}
            value={kyc.source_of_funds ?? ""}
            onChange={(e) => setKYC({ source_of_funds: e.target.value })}
          />
          <Input
            label={t("expected_monthly_turnover") || "Expected monthly turnover"}
            value={
              kyc.expected_monthly_turnover === null || kyc.expected_monthly_turnover === undefined
                ? ""
                : String(kyc.expected_monthly_turnover)
            }
            onChange={(e) => setKYC({ expected_monthly_turnover: e.target.value })}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <label className="flex items-center gap-2 text-sm mt-2">
            <input
              type="checkbox"
              checked={!!kyc.is_pep}
              onChange={(e) => setKYC({ is_pep: e.target.checked })}
            />
            {t("is_pep") || "Is PEP"}
          </label>
          <Input
            label={t("aml_notes") || "AML notes"}
            value={kyc.aml_notes ?? ""}
            onChange={(e) => setKYC({ aml_notes: e.target.value })}
          />
        </div>
      </div>

      {/* Government IDs (TEXT ONLY) */}
      <div className="space-y-2">
        <div className="font-semibold text-sm">
          {t("government_ids") || "Government IDs"}
        </div>

        <div className="space-y-3">
          {ids.map((g, i) => (
            <div
              key={`${g.id_type}-${g.id_number}-${i}`}
              className="border rounded p-3 bg-white dark:bg-[#0f1115] dark:border-gray-800"
            >
              <div className="grid sm:grid-cols-4 gap-3 items-end">
                <Select
                  label={t("id_type") || "ID type"}
                  value={g.id_type}
                  onChange={(e) => updateID(i, { id_type: e.target.value as GovernmentIDType })}
                  options={idTypeOptions}
                />

                <Input
                  label={t("id_number") || "ID number"}
                  value={g.id_number}
                  onChange={(e) => updateID(i, { id_number: e.target.value })}
                />

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!g.is_primary}
                    onChange={(e) => setPrimary(i, e.target.checked)}
                  />
                  {t("primary") || "Primary"}
                </label>

                <button
                  type="button"
                  className="text-xs underline text-red-600 justify-self-end"
                  onClick={() => removeID(i)}
                >
                  {t("remove") || "Remove"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="underline text-sm" onClick={addID}>
          + {t("add_id") || "Add ID"}
        </button>
      </div>
    </div>
  );
}
