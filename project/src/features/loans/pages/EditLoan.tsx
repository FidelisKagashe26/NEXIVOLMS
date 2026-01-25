import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getLoan, updateLoan } from "../api";
import LoanForm from "../components/LoanForm";
import type { LoanCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

const EditLoan: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const { data, isLoading } = useQuery({ queryKey: ["loan", id], queryFn: () => getLoan(id!) });
  const mut = useMutation({
    mutationFn: (payload: LoanCreate) => updateLoan(id!, payload),
    onSuccess: () => nav("/loans", { replace: true })
  });

  if (!id) return <div className="text-red-600 text-sm">{t("invalid_id")}</div>;
  if (isLoading || !data) return <div>{t("loading")}</div>;

  const guarantors = Array.isArray(data.guarantorships)
    ? data.guarantorships.map((g: { guarantor: string }) => g.guarantor)
    : [];

  const initial: LoanCreate = {
    code: data.code,
    branch: data.branch,
    client: data.client,
    group: data.group,
    product: data.product,
    principal: data.principal,
    term: data.term,
    start_date: data.start_date ?? null,
    guarantors
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">{t("edit_loan")}</h1>
      <LoanForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};
export default EditLoan;
