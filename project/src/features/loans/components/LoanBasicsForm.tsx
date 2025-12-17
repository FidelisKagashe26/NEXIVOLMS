// src/features/loans/components/LoanBasicsForm.tsx
import React from "react";
import { Input } from "../../../components/ui/Input";
import type { LoanCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

export default function LoanBasicsForm({ value, onChange }: { value: LoanCreate; onChange(v: LoanCreate): void }) {
  const { t } = useI18n("common");
  function set<K extends keyof LoanCreate>(k: K, v: LoanCreate[K]) { onChange({ ...value, [k]: v }); }
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <Input label={`${t("code")} (${t("optional")})`} value={value.code ?? ""} onChange={(e)=>set("code", e.target.value || undefined)} />
      <Input label={`${t("product")} ID (UUID)`} value={value.product} onChange={(e)=>set("product", e.target.value)} required />
      <Input label={`Branch ID (UUID ${t("optional")})`} value={value.branch ?? ""} onChange={(e)=>set("branch", e.target.value || null)} />
      <Input label={`Client ID (UUID ${t("optional")})`} value={value.client ?? ""} onChange={(e)=>set("client", e.target.value || null)} />
      <Input label={`Group ID (UUID ${t("optional")})`} value={value.group ?? ""} onChange={(e)=>set("group", e.target.value || null)} />
      <Input label={t("principal")} value={value.principal} onChange={(e)=>set("principal", e.target.value)} required />
      <Input label={`${t("term")} (#)`} type="number" value={value.term} onChange={(e)=>set("term", Number(e.target.value) || 0)} required />
      <Input label={t("start")} type="date" value={value.start_date ?? ""} onChange={(e)=>set("start_date", e.target.value)} />
    </div>
  );
}
