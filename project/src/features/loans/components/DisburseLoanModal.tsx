import React, { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { DatePicker } from "../../../components/ui/DatePicker";
import { Input } from "../../../components/ui/Input";
import type { DisbursePayload } from "../types";
import { useI18n } from "@/i18n/useI18n";

interface Props {
  open: boolean;
  onClose(): void;
  onDisburse(payload: DisbursePayload): Promise<void> | void;
  loading?: boolean;
}
const DisburseLoanModal: React.FC<Props> = ({ open, onClose, onDisburse, loading }) => {
  const { t } = useI18n("common");
  const [happened_on, setDate] = useState<string>("");
  const [amount, setAmount] = useState<string>("");

  return (
    <Modal
      open={open}
      title={t("disburse_loan_title")}
      onClose={onClose}
      actions={
        <>
          <button className="px-4 py-2 rounded border mr-2" onClick={onClose}>
            {t("cancel")}
          </button>
          <Button
            onClick={() => void onDisburse({ happened_on, amount: amount || undefined })}
            disabled={loading || !happened_on}
          >
            {loading ? t("saving") : t("disburse")}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <DatePicker label={t("due_date")} value={happened_on} onChange={(e) => setDate(e.target.value)} />
        <Input label={`${t("principal")} (${t("optional") ?? "optional"})`} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>
    </Modal>
  );
};
export default DisburseLoanModal;
