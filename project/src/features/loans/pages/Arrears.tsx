import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getArrears } from "../api";
import type { ArrearsItem } from "../types";
import { Table } from "../../../components/ui/Table";
import { fmt } from "../../../lib/format";
import { useI18n } from "@/i18n/useI18n";

const Arrears: React.FC = () => {
  const { t } = useI18n("common");
  const { data, isLoading } = useQuery({ queryKey: ["loans-arrears"], queryFn: () => getArrears() });
  const rows: ArrearsItem[] = data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("arrears")}</h1>
      {isLoading ? <div>{t("loading")}</div> : (
        <Table<ArrearsItem>
          data={rows}
          getRowKey={(r) => r.loan_id + String(r.period)}
          columns={[
            { key: "loan_code", header: t("loan") },
            { key: "client", header: t("client") },
            { key: "period", header: t("period") },
            { key: "due_date", header: t("due_date") },
            { key: "dpd", header: t("days_past_due") || "DPD" },
            { key: "total_outstanding", header: t("overdue_amt") || "Outstanding", render: (r) => fmt.money(r.total_outstanding) },
          ]}
        />
      )}
    </div>
  );
};
export default Arrears;
