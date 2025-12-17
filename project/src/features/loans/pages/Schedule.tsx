import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getSchedule } from "../api";
import type { ScheduleItemDTO } from "../types";
import { Table } from "../../../components/ui/Table";
import { fmt } from "../../../lib/format";
import { useI18n } from "@/i18n/useI18n";

const Schedule: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n("common");
  const { data, isLoading } = useQuery({ queryKey: ["loan-schedule", id], queryFn: () => getSchedule(id!) });

  const rows: ScheduleItemDTO[] = data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("schedule")}</h1>
      {isLoading ? <div>{t("loading")}</div> : (
        <Table<ScheduleItemDTO>
          data={rows}
          getRowKey={(r) => r.id}
          columns={[
            { key: "period", header: t("period") },
            { key: "due_date", header: t("due_date") },
            { key: "principal_due", header: t("principal"), render: (r) => fmt.money(r.principal_due) },
            { key: "interest_due", header: "Interest", render: (r) => fmt.money(r.interest_due) },
            { key: "fees_due", header: t("fees"), render: (r) => fmt.money(r.fees_due) },
            { key: "penalty_due", header: t("penalty"), render: (r) => fmt.money(r.penalty_due) },
            { key: "total_due", header: t("total_due"), render: (r) => fmt.money(r.total_due) },
            { key: "total_paid", header: t("total_paid"), render: (r) => fmt.money(r.total_paid) },
            { key: "is_paid", header: t("paid") }
          ]}
        />
      )}
    </div>
  );
};
export default Schedule;
