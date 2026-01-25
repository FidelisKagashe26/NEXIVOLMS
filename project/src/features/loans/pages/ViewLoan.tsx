import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getLoan, approveLoan, disburseLoan, repayLoan } from "../api";
import ApproveLoanModal from "../components/ApproveLoanModal";
import DisburseLoanModal from "../components/DisburseLoanModal";
import RepayLoanModal from "../components/RepayLoanModal";
import { Button } from "../../../components/ui/Button";
import HasPermission from "../../../components/guard/HasPermission";
import { fmt } from "../../../lib/format";
import type { ApprovePayload, DisbursePayload, LoanDTO, LoanStatus, RepayPayload } from "../types";
import { useI18n } from "@/i18n/useI18n";

const STATUS_TONE: Record<LoanStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  APPROVED: "bg-amber-100 text-amber-700",
  DISBURSED: "bg-green-100 text-green-700",
  CLOSED: "bg-slate-100 text-slate-700",
  WRITTEN_OFF: "bg-red-100 text-red-700",
};

const ViewLoan: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { t } = useI18n("common");
  const { data, isLoading } = useQuery<LoanDTO>({ queryKey: ["loan", id], queryFn: () => getLoan(id!) });

  const [approveOpen, setApproveOpen] = useState(false);
  const [disburseOpen, setDisburseOpen] = useState(false);
  const [repayOpen, setRepayOpen] = useState(false);

  const approve = useMutation({
    mutationFn: (payload: ApprovePayload) => approveLoan(id!, payload),
    onSuccess: () => { setApproveOpen(false); void qc.invalidateQueries({ queryKey: ["loan", id] }); }
  });
  const disburse = useMutation({
    mutationFn: (p: DisbursePayload) => disburseLoan(id!, p),
    onSuccess: () => { setDisburseOpen(false); void qc.invalidateQueries({ queryKey: ["loan", id] }); }
  });
  const repay = useMutation({
    mutationFn: (p: RepayPayload) => repayLoan(id!, p),
    onSuccess: () => { setRepayOpen(false); void qc.invalidateQueries({ queryKey: ["loan", id] }); }
  });

  const status = data?.status ?? "DRAFT";
  const canApprove = status === "DRAFT";
  const canDisburse = status === "APPROVED" || status === "DISBURSED";
  const canRepay = status === "APPROVED" || status === "DISBURSED";

  const statusClass = useMemo(() => STATUS_TONE[status as LoanStatus] || "bg-gray-100 text-gray-700", [status]);

  if (isLoading || !data) return <div>{t("loading")}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">{t("loan")} {data.code}</h1>
          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs ${statusClass}`}>
            {data.status}
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          <HasPermission perm="loans.change_loan">
            <Link to={`/loans/${data.id}/edit`} className="underline">{t("edit")}</Link>
          </HasPermission>
          {canApprove && (
            <HasPermission perm="loans.approve_loan">
              <button className="px-3 py-2 rounded text-sm border" onClick={() => setApproveOpen(true)}>
                {t("approve")}
              </button>
            </HasPermission>
          )}
          {canDisburse && (
            <HasPermission perm="loans.disburse_loan">
              <button className="px-3 py-2 rounded text-sm border" onClick={() => setDisburseOpen(true)}>
                {t("disburse")}
              </button>
            </HasPermission>
          )}
          {canRepay && (
            <HasPermission perm="loans.repay_loan">
              <Button onClick={() => setRepayOpen(true)}>{t("repay")}</Button>
            </HasPermission>
          )}
          <HasPermission perm="loans.view_loan">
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
        <div><div className="text-sm text-gray-500">{t("total_due")}</div><div>{fmt.money(data.total_due ?? "0")}</div></div>
        <div><div className="text-sm text-gray-500">{t("total_paid")}</div><div>{fmt.money(data.total_paid ?? "0")}</div></div>
        <div><div className="text-sm text-gray-500">{t("approved_on") || "Approved on"}</div><div>{fmt.date(data.approved_on) || "-"}</div></div>
        <div><div className="text-sm text-gray-500">{t("disbursed_on") || "Disbursed on"}</div><div>{fmt.date(data.disbursed_on) || "-"}</div></div>
        <div><div className="text-sm text-gray-500">{t("closed_on") || "Closed on"}</div><div>{fmt.date(data.closed_on) || "-"}</div></div>
      </div>

      <div className="card card-p">
        <h2 className="font-semibold mb-2">{t("guarantors") || "Guarantors"}</h2>
        {Array.isArray(data.guarantorships) && data.guarantorships.length > 0 ? (
          <div className="space-y-1 text-sm">
            {data.guarantorships.map((g) => (
              <div key={g.id} className="flex items-center justify-between">
                <span>{g.guarantor_name || g.guarantor}</span>
                <span className="text-gray-500">{fmt.money(g.amount)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-gray-500">-</div>
        )}
      </div>

      <ApproveLoanModal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        onApprove={(p) => approve.mutate(p)}
        loading={approve.isPending}
        startDate={data.start_date}
      />
      <DisburseLoanModal
        open={disburseOpen}
        onClose={() => setDisburseOpen(false)}
        onDisburse={(p) => disburse.mutate(p)}
        loading={disburse.isPending}
      />
      <RepayLoanModal
        open={repayOpen}
        onClose={() => setRepayOpen(false)}
        onRepay={(p) => repay.mutate(p)}
        loading={repay.isPending}
      />
    </div>
  );
};
export default ViewLoan;
