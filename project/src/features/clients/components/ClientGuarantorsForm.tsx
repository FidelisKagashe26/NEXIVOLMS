import React from "react";
import { Input } from "../../../components/ui/Input";
import { Select, type Option } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";
import type { GuarantorType } from "../types";

export type GuarantorDraft = {
  id?: string;
  tempId: string;

  guarantor_type: GuarantorType;
  full_name: string;
  relationship_to_client?: string;

  phone: string;
  alt_phone?: string;
  email?: string;

  nida_id?: string;
  address_line1?: string;
  ward?: string;
  district?: string;
  region?: string;
  country?: string;

  occupation?: string;
  notes?: string;
};

type Props = {
  value: GuarantorDraft[];
  onChange(next: GuarantorDraft[]): void;
  onRemove?(index: number): void;
};

function makeId() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

export default function ClientGuarantorsForm({ value, onChange, onRemove }: Props) {
  const { t } = useI18n("common");

  const typeOptions: Option[] = [
    { value: "PERSON", label: t("client_type_person") || "Person" },
    { value: "BUSINESS", label: t("client_type_business") || "Business" },
  ];

  const addGuarantor = () => {
    onChange([
      ...value,
      {
        tempId: makeId(),
        guarantor_type: "PERSON",
        full_name: "",
        relationship_to_client: "",
        phone: "",
        alt_phone: "",
        email: "",
        nida_id: "",
        address_line1: "",
        ward: "",
        district: "",
        region: "",
        country: "Tanzania",
        occupation: "",
        notes: "",
      },
    ]);
  };

  const update = (index: number, patch: Partial<GuarantorDraft>) => {
    const next = [...value];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const remove = (index: number) => {
    if (onRemove) {
      onRemove(index);
      return;
    }
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {value.map((g, index) => (
        <div
          key={g.tempId}
          className="border dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-[#0f1115] shadow-sm space-y-4 text-sm text-gray-900 dark:text-gray-100"
        >
          <div className="flex items-center justify-between">
            <div className="font-semibold text-sm">
              {t("guarantor_title") || `Guarantor ${index + 1}`}
            </div>
            <span className="text-[11px] text-gray-500 dark:text-gray-300">
              {t("guarantor_subtitle") || "Basic details for this guarantor"}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label={t("guarantor_type") || "Guarantor type"}
              value={g.guarantor_type}
              onChange={(e) => update(index, { guarantor_type: e.target.value as GuarantorType })}
              options={typeOptions}
            />
            <Input
              label={t("guarantor_full_name") || "Guarantor full name"}
              value={g.full_name}
              onChange={(e) => update(index, { full_name: e.target.value })}
              required
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input
              label={t("guarantor_phone") || "Primary phone"}
              value={g.phone}
              onChange={(e) => update(index, { phone: e.target.value })}
              required
            />
            <Input
              label={t("guarantor_alt_phone") || "Alternate phone"}
              value={g.alt_phone ?? ""}
              onChange={(e) => update(index, { alt_phone: e.target.value })}
            />
            <Input
              label={t("email") || "Email"}
              value={g.email ?? ""}
              onChange={(e) => update(index, { email: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label={t("guarantor_relationship") || "Relationship to applicant"}
              value={g.relationship_to_client ?? ""}
              onChange={(e) => update(index, { relationship_to_client: e.target.value })}
            />
            <Input
              label={t("guarantor_nida") || "NIDA ID"}
              value={g.nida_id ?? ""}
              onChange={(e) => update(index, { nida_id: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label={t("guarantor_address") || "Address / residence"}
              value={g.address_line1 ?? ""}
              onChange={(e) => update(index, { address_line1: e.target.value })}
            />
            <Input
              label={t("ward") || "Ward"}
              value={g.ward ?? ""}
              onChange={(e) => update(index, { ward: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input
              label={t("district") || "District"}
              value={g.district ?? ""}
              onChange={(e) => update(index, { district: e.target.value })}
            />
            <Input
              label={t("region") || "Region"}
              value={g.region ?? ""}
              onChange={(e) => update(index, { region: e.target.value })}
            />
            <Input
              label={t("country") || "Country"}
              value={g.country ?? ""}
              onChange={(e) => update(index, { country: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label={t("occupation") || "Occupation"}
              value={g.occupation ?? ""}
              onChange={(e) => update(index, { occupation: e.target.value })}
            />
            <Input
              label={t("notes") || "Additional notes"}
              value={g.notes ?? ""}
              onChange={(e) => update(index, { notes: e.target.value })}
            />
          </div>

          <div className="flex justify-end pt-2 border-t border-dashed border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              className="text-xs sm:text-sm border-red-300 text-red-600"
              onClick={() => remove(index)}
            >
              {t("remove_guarantor") || "Remove guarantor"}
            </Button>
          </div>
        </div>
      ))}

      <Button type="button" onClick={addGuarantor} className="text-xs sm:text-sm">
        + {t("add_guarantor") || "Add guarantor"}
      </Button>

      <p className="text-xs text-gray-500 dark:text-gray-300 mt-1">
        {t("guarantor_hint") ||
          "You can add one or more guarantors (for example 2 or 3) depending on your policy."}
      </p>
    </div>
  );
}
