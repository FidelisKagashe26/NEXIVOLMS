import React, { useState } from "react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import type { LoanCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

interface Props {
  initial?: LoanCreate;
  onSubmit(values: LoanCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: LoanCreate = {
  code: undefined,
  branch: null,
  client: null,
  group: null,
  product: "",
  principal: "0.00",
  term: 12,
  start_date: "",
  guarantors: []
};

const LoanForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");
  const [values, setValues] = useState<LoanCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof LoanCreate>(k: K, v: LoanCreate[K]) => setValues((s) => ({ ...s, [k]: v }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); void onSubmit(values); }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label={`${t("code") ?? "Code"} (${t("optional") ?? "optional"})`} value={values.code ?? ""} onChange={(e) => set("code", e.target.value || undefined)} />
        <Input label={`${t("product")} ID (UUID)`} value={values.product} onChange={(e) => set("product", e.target.value)} required />
        <Input label={`Branch ID (UUID ${t("optional") ?? "optional"})`} value={values.branch ?? ""} onChange={(e) => set("branch", e.target.value || null)} />
        <Input label={`Client ID (UUID ${t("optional") ?? "optional"})`} value={values.client ?? ""} onChange={(e) => set("client", e.target.value || null)} />
        <Input label={`Group ID (UUID ${t("optional") ?? "optional"})`} value={values.group ?? ""} onChange={(e) => set("group", e.target.value || null)} />
        <Input label={t("principal")} value={values.principal} onChange={(e) => set("principal", e.target.value)} required />
        <Input label={`${t("term")} (#)`} type="number" value={values.term} onChange={(e) => set("term", Number(e.target.value) || 0)} required />
        <Input label={t("start")} type="date" value={values.start_date ?? ""} onChange={(e) => set("start_date", e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? t("saving") : t("save")}</Button>
    </form>
  );
};
export default LoanForm;
