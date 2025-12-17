// src/features/loans/components/LoanDocsForm.tsx
import React from "react";
import { Input } from "../../../components/ui/Input";
import { useI18n } from "@/i18n/useI18n";

export type LoanDocsState = {
  collateral_notes?: string;
  attachments?: File[];
};

export default function LoanDocsForm({ value, onChange }: { value: LoanDocsState; onChange(v: LoanDocsState): void; }) {
  const { t } = useI18n("common");
  function set<K extends keyof LoanDocsState>(k: K, v: LoanDocsState[K]) { onChange({ ...value, [k]: v }); }

  return (
    <div className="space-y-4">
      <Input label={t("collateral_notes") ?? "Collateral notes"} value={value.collateral_notes ?? ""} onChange={(e)=>set("collateral_notes", e.target.value)} />
      <label className="text-sm text-gray-700 dark:text-gray-200">
        {t("attachments")} (images/pdf)
        <input type="file" multiple className="block mt-1"
          accept="image/*,application/pdf"
          onChange={(e)=> set("attachments", Array.from(e.target.files ?? []))} />
      </label>
    </div>
  );
}
