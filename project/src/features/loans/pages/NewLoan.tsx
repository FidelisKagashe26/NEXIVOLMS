// src/features/loans/pages/NewLoan.tsx  (REPLACE with wizard)
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createLoan } from "../api";
import LoanBasicsForm from "../components/LoanBasicsForm";
import LoanGuarantorsForm from "../components/LoanGuarantorsForm";
import type { LoanCreate } from "../types";
import { StepDots } from "../../../components/ui/StepDots";
import { useI18n } from "@/i18n/useI18n";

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

export default function NewLoan() {
  const nav = useNavigate();
  const { t } = useI18n("common");
  const [step, setStep] = React.useState<1 | 2>(1);
  const [v, setV] = React.useState<LoanCreate>(defaults);

  const mut = useMutation({
    mutationFn: async () => {
      await createLoan(v);
    },
    onSuccess: () => nav("/loans", { replace: true })
  });

  const primary = getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim() || "#4f46e5";
  const hasBorrower = Boolean(v.client) || Boolean(v.group);
  const hasProduct = Boolean(v.product);
  const principal = Number(v.principal);
  const hasPrincipal = Number.isFinite(principal) && principal > 0;
  const hasTerm = v.term > 0;
  const canContinue = hasBorrower && hasProduct && hasPrincipal && hasTerm;

  const needsGuarantors = Boolean(v.client) && !v.group;
  const hasGuarantors = !needsGuarantors || (v.guarantors ?? []).length > 0;
  const canSave = canContinue && hasGuarantors;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("new_loan")}</h1>
        <StepDots step={step} total={2} />
      </div>

      <div className="rounded-xl border bg-white dark:bg-[#0f1115] dark:border-gray-800 p-4">
        {step === 1 ? (
          <LoanBasicsForm value={v} onChange={setV} />
        ) : (
          <>
            {needsGuarantors ? (
              <LoanGuarantorsForm
                value={v.guarantors ?? []}
                onChange={(guarantors) => setV({ ...v, guarantors })}
              />
            ) : (
              <div className="text-sm text-gray-600 dark:text-gray-300">
                {t("loan_no_guarantor_required") || "Guarantors are required only for individual loans."}
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex justify-between">
        <button className="px-4 py-2 rounded border" disabled={step === 1} onClick={() => setStep(1)}>
          &lt;- {t("back")}
        </button>
        {step === 1 ? (
          <button
            className="px-4 py-2 rounded text-white disabled:opacity-50"
            style={{ background: primary }}
            onClick={() => setStep(2)}
            disabled={!canContinue}
          >
            {t("continue")}
          </button>
        ) : (
          <button
            className="px-4 py-2 rounded text-white disabled:opacity-50"
            style={{ background: primary }}
            onClick={() => mut.mutate()}
            disabled={mut.isPending || !canSave}
          >
            {mut.isPending ? t("saving") : t("save")}
          </button>
        )}
      </div>
    </div>
  );
}
