import React, { useState } from "react";
import { Button } from "../../../components/ui/Button";
import LoanBasicsForm from "./LoanBasicsForm";
import LoanGuarantorsForm from "./LoanGuarantorsForm";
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
  start_date: null,
  guarantors: []
};

const LoanForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");
  const [values, setValues] = useState<LoanCreate>({ ...defaults, ...(initial ?? {}) });

  const hasBorrower = Boolean(values.client) || Boolean(values.group);
  const hasProduct = Boolean(values.product);
  const principal = Number(values.principal);
  const hasPrincipal = Number.isFinite(principal) && principal > 0;
  const hasTerm = values.term > 0;
  const needsGuarantors = Boolean(values.client) && !values.group;
  const hasGuarantors = !needsGuarantors || (values.guarantors ?? []).length > 0;
  const canSubmit = hasBorrower && hasProduct && hasPrincipal && hasTerm && hasGuarantors;

  return (
    <form onSubmit={(e) => { e.preventDefault(); void onSubmit(values); }} className="space-y-6">
      <LoanBasicsForm value={values} onChange={setValues} />

      {needsGuarantors ? (
        <LoanGuarantorsForm
          value={values.guarantors ?? []}
          onChange={(guarantors) => setValues((s) => ({ ...s, guarantors }))}
        />
      ) : (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {t("loan_no_guarantor_required") || "Guarantors are required only for individual loans."}
        </div>
      )}

      <Button type="submit" disabled={submitting || !canSubmit} className="text-white">
        {submitting ? t("saving") : t("save")}
      </Button>
    </form>
  );
};
export default LoanForm;
