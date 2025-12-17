import React, { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { DatePicker } from "../../../components/ui/DatePicker";
import { Input } from "../../../components/ui/Input";
import type { RepayPayload } from "../types";
import { useI18n } from "@/i18n/useI18n";

interface Props {
  open: boolean;
  onClose(): void;
  onRepay(payload: RepayPayload): Promise<void> | void;
  loading?: boolean;
}
const RepayLoanModal: React.FC<Props> = ({ open, onClose, onRepay, loading }) => {
  const { t } = useI18n("common");
  const [happened_on, setDate] = useState<string>("");
  const [amount, setAmount] = useState<string>("0.00");

  return (
    <Modal
      open={open}
      title={t("repay_loan_title")}
      onClose={onClose}
      actions={
        <>
          <button className="px-4 py-2 rounded border mr-2" onClick={onClose}>
            {t("cancel")}
          </button>
          <Button
            onClick={() => void onRepay({ happened_on, amount })}
            disabled={loading || !happened_on || !amount}
          >
            {loading ? t("saving") : t("save")}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <DatePicker label={t("due_date")} value={happened_on} onChange={(e) => setDate(e.target.value)} />
        <Input label={t("principal")} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>
    </Modal>
  );
};
export default RepayLoanModal;
