import React, { useMemo, useState } from "react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import type {
  ClientKYCUpsert,
  KYCProfilePayload,
  GovernmentIDType,
  GovernmentIDDTO,
  GovernmentIDTextPayload,
  GovernmentIDMultipartPayload,
  GovernmentIDUpdatePayload,
  EducationLevel,
} from "../types";
import { useI18n } from "@/i18n/useI18n";
import {
  createGovernmentID,
  updateGovernmentID,
  deleteGovernmentID,
} from "../api";

type Props = {
  value: ClientKYCUpsert;
  onChange(next: ClientKYCUpsert): void;

  /** Ukiweka clientId, component ita-enable uploads za photo/signature kupitia /government-ids/ */
  clientId?: string;

  /** IDs zilizopo server (kwa kuonyesha photo_url/signature_url na kufanya update/delete kwa usahihi) */
  existingGovernmentIDs?: GovernmentIDDTO[];

  /** Callback uki-upload/delete ili parent ifanye refetch */
  onGovernmentIDsChanged?: () => void;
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

function keyOf(idType: string, idNumber: string) {
  return `${idType}:${(idNumber || "").trim()}`;
}

export default function ClientDocumentsForm({
  value,
  onChange,
  clientId,
  existingGovernmentIDs,
  onGovernmentIDsChanged,
}: Props) {
  const { t } = useI18n("common");

  const kyc = value.kyc_profile ?? {};
  const ids = value.government_ids ?? [];

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  const serverMap = useMemo(() => {
    const m = new Map<string, GovernmentIDDTO>();
    (existingGovernmentIDs ?? []).forEach((g) =>
      m.set(keyOf(g.id_type, g.id_number), g),
    );
    return m;
  }, [existingGovernmentIDs]);

  const setKYC = (patch: Partial<KYCProfilePayload>) => {
    onChange({
      ...value,
      kyc_profile: { ...(value.kyc_profile ?? {}), ...patch },
    });
  };

  const setIDs = (next: GovernmentIDTextPayload[]) => {
    onChange({ ...value, government_ids: next });
  };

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
    if (next.length && !next.some((x) => x.is_primary)) next[0].is_primary = true;
    setIDs(next);
  };

  const removeID = async (i: number) => {
    const item = ids[i];
    const k = keyOf(item.id_type, item.id_number);
    const serverRow = serverMap.get(k);

    if (clientId && serverRow?.id) {
      try {
        setError("");
        setBusyKey(k);
        await deleteGovernmentID(serverRow.id);
        onGovernmentIDsChanged?.();
      } catch {
        setError(t("failed_delete_id") || "Failed to delete ID.");
      } finally {
        setBusyKey(null);
      }
    }

    const next = ids.filter((_, idx) => idx !== i);
    if (next.length && !next.some((x) => x.is_primary)) {
      next[0] = { ...next[0], is_primary: true };
    }
    setIDs(next);
  };

  /**
   * Upload/remove photo/signature:
   * - If server row exists => PATCH /government-ids/{id}/
   * - If not exists yet => POST /government-ids/ (creates row and uploads file)
   */
  const upsertIdMedia = async (
    item: GovernmentIDTextPayload,
    patch: GovernmentIDUpdatePayload,
  ) => {
    if (!clientId) {
      setError(t("save_client_first") || "Save client first to upload images.");
      return;
    }

    const k = keyOf(item.id_type, item.id_number);
    if (!item.id_number?.trim()) {
      setError(t("id_number_required") || "ID number is required.");
      return;
    }

    try {
      setError("");
      setBusyKey(k);

      const existing = serverMap.get(k);

      if (existing?.id) {
        await updateGovernmentID(existing.id, patch);
      } else {
        const payload: GovernmentIDMultipartPayload = {
          client: clientId,
          id_type: item.id_type,
          id_number: item.id_number.trim(),
          is_primary: !!item.is_primary,
          ...patch,
        };
        await createGovernmentID(payload);
      }

      onGovernmentIDsChanged?.();
    } catch {
      setError(
        t("failed_upload_id_media") ||
          "Failed to upload/remove ID media. Check uniqueness or permissions.",
      );
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KYC Profile (TEXT ONLY) */}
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
            value={kyc.education_level ?? ""}
            onChange={(e) =>
              setKYC({
                education_level: (e.target.value || undefined) as KYCProfilePayload["education_level"],
              })
            }
            options={edu}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label={t("occupation") || "Occupation"}
            value={kyc.occupation ?? ""}
            onChange={(e) => setKYC({ occupation: e.target.value })}
          />
          <Input
            label={t("source_of_funds") || "Source of funds"}
            value={kyc.source_of_funds ?? ""}
            onChange={(e) => setKYC({ source_of_funds: e.target.value })}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4 items-end">
          <Input
            label={t("expected_monthly_turnover") || "Expected monthly turnover"}
            value={kyc.expected_monthly_turnover ?? ""}
            onChange={(e) =>
              setKYC({
                expected_monthly_turnover: e.target.value.trim()
                  ? e.target.value
                  : null,
              })
            }
          />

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

      {/* Government IDs */}
      <div className="space-y-2">
        <div className="font-semibold text-sm">
          {t("government_ids") || "Government IDs"}
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}

        <div className="space-y-3">
          {ids.map((g, i) => {
            const k = keyOf(g.id_type, g.id_number);
            const serverRow = serverMap.get(k);
            const busy = busyKey === k;

            return (
              <div
                key={`${k}-${i}`}
                className="border rounded p-3 bg-white dark:bg-[#0f1115] dark:border-gray-800"
              >
                <div className="grid sm:grid-cols-5 gap-3 items-end">
                  <Select
                    label={t("id_type") || "ID type"}
                    value={g.id_type}
                    onChange={(e) =>
                      updateID(i, { id_type: e.target.value as GovernmentIDType })
                    }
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

                  <div className="text-xs text-gray-500 dark:text-gray-400 sm:col-span-2">
                    {serverRow?.photo_url
                      ? t("photo_uploaded") || "Photo: uploaded"
                      : t("photo_none") || "Photo: —"}
                    {" · "}
                    {serverRow?.signature_url
                      ? t("signature_uploaded") || "Signature: uploaded"
                      : t("signature_none") || "Signature: —"}
                  </div>
                </div>

                {/* Upload controls (only if clientId provided) */}
                {clientId && (
                  <div className="grid sm:grid-cols-4 gap-3 mt-3 items-end">
                    <label className="text-sm text-gray-700 dark:text-gray-200">
                      {t("photo") || "Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        className="block mt-1"
                        disabled={busy}
                        onChange={(e) =>
                          upsertIdMedia(g, { photo: e.target.files?.[0] ?? null })
                        }
                      />
                    </label>

                    <label className="text-sm text-gray-700 dark:text-gray-200">
                      {t("signature") || "Signature"}
                      <input
                        type="file"
                        accept="image/*"
                        className="block mt-1"
                        disabled={busy}
                        onChange={(e) =>
                          upsertIdMedia(g, { signature: e.target.files?.[0] ?? null })
                        }
                      />
                    </label>

                    <button
                      type="button"
                      className="text-xs underline text-amber-700 disabled:opacity-50"
                      disabled={busy || !serverRow?.photo_url}
                      onClick={() => upsertIdMedia(g, { remove_photo: true })}
                    >
                      {t("remove_photo") || "Remove photo"}
                    </button>

                    <button
                      type="button"
                      className="text-xs underline text-amber-700 disabled:opacity-50"
                      disabled={busy || !serverRow?.signature_url}
                      onClick={() => upsertIdMedia(g, { remove_signature: true })}
                    >
                      {t("remove_signature") || "Remove signature"}
                    </button>
                  </div>
                )}

                <div className="flex justify-end mt-3">
                  <button
                    type="button"
                    className="text-xs underline text-red-600 disabled:opacity-50"
                    disabled={busy}
                    onClick={() => removeID(i)}
                  >
                    {busy ? t("working") || "Working..." : t("remove") || "Remove"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button type="button" className="underline text-sm" onClick={addID}>
          + {t("add_id") || "Add ID"}
        </button>

        {!clientId && (
          <div className="text-xs text-gray-500 mt-2">
            {t("id_media_requires_saved_client") ||
              "Note: Photo/signature uploads require the client to be saved first."}
          </div>
        )}
      </div>
    </div>
  );
}
