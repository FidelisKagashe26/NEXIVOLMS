import React from "react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";

export type GuarantorDraft = {
  tempId: string;
  full_name: string;
  relationship: string;

  phone: string;
  alt_phone?: string;
  whatsapp_phone?: string;

  nida_id?: string;
  date_of_birth?: string;

  address: string;
  employer_name?: string;
  job_title?: string;
  monthly_income?: string;

  notes?: string;
};

type Props = {
  value: GuarantorDraft[];
  onChange(next: GuarantorDraft[]): void;
};

function makeId() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

export default function ClientGuarantorsForm({ value, onChange }: Props) {
  const { t } = useI18n("common");

  const addGuarantor = () => {
    onChange([
      ...value,
      {
        tempId: makeId(),
        full_name: "",
        relationship: "",
        phone: "",
        alt_phone: "",
        whatsapp_phone: "",
        nida_id: "",
        date_of_birth: "",
        address: "",
        employer_name: "",
        job_title: "",
        monthly_income: "",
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
            <Input
              label={t("guarantor_full_name") || "Guarantor full name"}
              value={g.full_name}
              onChange={(e) => update(index, { full_name: e.target.value })}
              required
            />
            <Input
              label={t("guarantor_relationship") || "Relationship to applicant"}
              value={g.relationship}
              onChange={(e) => update(index, { relationship: e.target.value })}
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
              label={t("guarantor_whatsapp_phone") || "WhatsApp phone"}
              value={g.whatsapp_phone ?? ""}
              onChange={(e) => update(index, { whatsapp_phone: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label={t("guarantor_nida") || "NIDA ID"}
              value={g.nida_id ?? ""}
              onChange={(e) => update(index, { nida_id: e.target.value })}
            />
            <Input
              label={t("guarantor_date_of_birth") || "Date of birth"}
              type="date"
              value={g.date_of_birth ?? ""}
              onChange={(e) => update(index, { date_of_birth: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label={t("guarantor_address") || "Address / residence"}
              value={g.address}
              onChange={(e) => update(index, { address: e.target.value })}
            />
            <Input
              label={t("guarantor_employer_name") || "Employer / business name"}
              value={g.employer_name ?? ""}
              onChange={(e) => update(index, { employer_name: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label={t("guarantor_job_title") || "Job title / role"}
              value={g.job_title ?? ""}
              onChange={(e) => update(index, { job_title: e.target.value })}
            />
            <Input
              label={t("guarantor_monthly_income") || "Approx. monthly income"}
              value={g.monthly_income ?? ""}
              onChange={(e) => update(index, { monthly_income: e.target.value })}
            />
          </div>

          <Input
            label={t("notes") || "Additional notes"}
            value={g.notes ?? ""}
            onChange={(e) => update(index, { notes: e.target.value })}
          />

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
