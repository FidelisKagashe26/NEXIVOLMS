import React, { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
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
  const [paidAt, setPaidAt] = useState<string>("");
  const [amount, setAmount] = useState<string>("0.00");
  const [note, setNote] = useState<string>("");

  const amt = Number(amount);
  const canSubmit = Number.isFinite(amt) && amt > 0;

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
            onClick={() => void onRepay({ amount, paid_at: paidAt || undefined, note: note || undefined })}
            disabled={loading || !canSubmit}
          >
            {loading ? t("saving") : t("save")}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input
          label={t("amount")}
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Input
          label={t("paid_at") || "Paid at"}
          type="datetime-local"
          value={paidAt}
          onChange={(e) => setPaidAt(e.target.value)}
        />
        <Input
          label={t("notes") || "Notes"}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </Modal>
  );
};
export default RepayLoanModal;
