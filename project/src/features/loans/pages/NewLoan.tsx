// src/features/loans/pages/NewLoan.tsx  (REPLACE with wizard)
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createLoan } from "../api";
import LoanBasicsForm from "../components/LoanBasicsForm";
import LoanDocsForm, { LoanDocsState } from "../components/LoanDocsForm";
import type { LoanCreate } from "../types";
import { StepDots } from "../../../components/ui/StepDots";
import { useI18n } from "@/i18n/useI18n";

const defaults: LoanCreate = { code: undefined, branch: null, client: null, group: null, product: "", principal: "0.00", term: 12, start_date: "", guarantors: [] };

export default function NewLoan() {
  const nav = useNavigate();
  const { t } = useI18n("common");
  const [step, setStep] = React.useState<1|2>(1);
  const [v, setV] = React.useState<LoanCreate>(defaults);
  const [d, setD] = React.useState<LoanDocsState>({});

  const mut = useMutation({
    mutationFn: async () => {
      // NOTE: if you have /loans/{id}/documents/ you can upload d.attachments after create
      await createLoan(v);
    },
    onSuccess: () => nav("/loans", { replace: true })
  });

  const primary = getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim() || "#4f46e5";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("new_loan")}</h1>
        <StepDots step={step} total={2} />
      </div>

      <div className="rounded-xl border bg-white dark:bg-[#0f1115] dark:border-gray-800 p-4">
        {step === 1 ? <LoanBasicsForm value={v} onChange={setV} /> : <LoanDocsForm value={d} onChange={setD} />}
      </div>

      <div className="flex justify-between">
        <button className="px-4 py-2 rounded border" disabled={step===1} onClick={()=>setStep(1)}>← {t("back")}</button>
        {step===1 ? (
          <button className="px-4 py-2 rounded text-white" style={{ background: primary }} onClick={()=>setStep(2)}>{t("continue")}</button>
        ) : (
          <button className="px-4 py-2 rounded text-white disabled:opacity-50" style={{ background: primary }} onClick={()=>mut.mutate()} disabled={mut.isPending}>
            {mut.isPending ? t("saving") : t("save")}
          </button>
        )}
      </div>
    </div>
  );
}
