import React, { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { DatePicker } from "../../../components/ui/DatePicker";
import type { ApprovePayload } from "../types";
import { useI18n } from "@/i18n/useI18n";

interface Props {
  open: boolean;
  onClose(): void;
  onApprove(payload: ApprovePayload): Promise<void> | void;
  loading?: boolean;
  startDate?: string | null;
}
const ApproveLoanModal: React.FC<Props> = ({ open, onClose, onApprove, loading, startDate }) => {
  const { t } = useI18n("common");
  const [localDate, setLocalDate] = useState<string>(startDate ?? "");

  useEffect(() => {
    if (open) setLocalDate(startDate ?? "");
  }, [open, startDate]);

  const requiresDate = !startDate;

  return (
    <Modal
      open={open}
      title={t("approve_loan_title")}
      onClose={onClose}
      actions={
        <>
          <button className="px-4 py-2 rounded border mr-2" onClick={onClose}>
            {t("cancel")}
          </button>
          <Button
            onClick={() => void onApprove(localDate ? { start_date: localDate } : {})}
            disabled={loading || (requiresDate && !localDate)}
          >
            {loading ? t("saving") : t("approve")}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p>{t("approve_loan_prompt")}</p>
        <DatePicker label={t("start")} value={localDate} onChange={(e) => setLocalDate(e.target.value)} />
        <p className="text-xs text-gray-500">
          {t("loan_start_date_help") || "Start date is used to build the repayment schedule."}
        </p>
      </div>
    </Modal>
  );
};
export default ApproveLoanModal;
