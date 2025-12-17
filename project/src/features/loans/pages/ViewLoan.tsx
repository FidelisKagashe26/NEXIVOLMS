import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getLoan, approveLoan, disburseLoan, repayLoan } from "../api";
import ApproveLoanModal from "../components/ApproveLoanModal";
import DisburseLoanModal from "../components/DisburseLoanModal";
import RepayLoanModal from "../components/RepayLoanModal";
import { Button } from "../../../components/ui/Button";
import HasPermission from "../../../components/guard/HasPermission";
import { fmt } from "../../../lib/format";
import { useI18n } from "@/i18n/useI18n";

const ViewLoan: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { t } = useI18n("common");
  const { data, isLoading } = useQuery({ queryKey: ["loan", id], queryFn: () => getLoan(id!) });

  const [approveOpen, setApproveOpen] = useState(false);
  const [disburseOpen, setDisburseOpen] = useState(false);
  const [repayOpen, setRepayOpen] = useState(false);

  const approve = useMutation({
    mutationFn: () => approveLoan(id!),
    onSuccess: () => { setApproveOpen(false); void qc.invalidateQueries({ queryKey: ["loan", id] }); }
  });
  const disburse = useMutation({
    mutationFn: (p: { happened_on: string; amount?: string }) => disburseLoan(id!, p),
    onSuccess: () => { setDisburseOpen(false); void qc.invalidateQueries({ queryKey: ["loan", id] }); }
  });
  const repay = useMutation({
    mutationFn: (p: { happened_on: string; amount: string }) => repayLoan(id!, p),
    onSuccess: () => { setRepayOpen(false); void qc.invalidateQueries({ queryKey: ["loan", id] }); }
  });

  if (isLoading || !data) return <div>{t("loading")}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("loan")} {data.code}</h1>
        <div className="flex gap-2">
          <HasPermission allOf={["Loans | loan | Can change loan"]}>
            <Link to={`/loans/${data.id}/edit`} className="underline">{t("edit")}</Link>
          </HasPermission>
          <HasPermission anyOf={["Loans | disbursement | Can add disbursement"]}>
            <button className="px-3 py-2 rounded text-sm border" onClick={() => setApproveOpen(true)}>
              {t("approve")}
            </button>
            <button className="px-3 py-2 rounded text-sm border" onClick={() => setDisburseOpen(true)}>
              {t("disburse")}
            </button>
          </HasPermission>
          <HasPermission anyOf={["Loans | repayment | Can add repayment"]}>
            <Button onClick={() => setRepayOpen(true)}>{t("repay")}</Button>
          </HasPermission>
          <HasPermission anyOf={["Loans | schedule item | Can view schedule item"]}>
            <Link to={`/loans/${data.id}/schedule`} className="underline">{t("schedule")}</Link>
          </HasPermission>
        </div>
      </div>

      <div className="card card-p grid sm:grid-cols-2 gap-4">
        <div><div className="text-sm text-gray-500">{t("code") ?? "Code"}</div><div>{data.code}</div></div>
        <div><div className="text-sm text-gray-500">{t("product")}</div><div>{data.product}</div></div>
        <div><div className="text-sm text-gray-500">{t("client")}</div><div>{data.client ?? "-"}</div></div>
        <div><div className="text-sm text-gray-500">{t("group")}</div><div>{data.group ?? "-"}</div></div>
        <div><div className="text-sm text-gray-500">{t("principal")}</div><div>{fmt.money(data.principal)}</div></div>
        <div><div className="text-sm text-gray-500">{t("term")}</div><div>{data.term}</div></div>
        <div><div className="text-sm text-gray-500">{t("start")}</div><div>{data.start_date ?? "-"}</div></div>
      </div>

      <ApproveLoanModal open={approveOpen} onClose={() => setApproveOpen(false)} onApprove={() => approve.mutate()} loading={approve.isPending} />
      <DisburseLoanModal open={disburseOpen} onClose={() => setDisburseOpen(false)} onDisburse={(p) => disburse.mutate(p)} loading={disburse.isPending} />
      <RepayLoanModal open={repayOpen} onClose={() => setRepayOpen(false)} onRepay={(p) => repay.mutate(p)} loading={repay.isPending} />
    </div>
  );
};
export default ViewLoan;
