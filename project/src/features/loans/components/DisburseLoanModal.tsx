import React, { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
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
  const [amount, setAmount] = useState<string>("0.00");
  const [channel, setChannel] = useState<string>("");
  const [reference, setReference] = useState<string>("");

  const amt = Number(amount);
  const canSubmit = Number.isFinite(amt) && amt > 0;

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
            onClick={() => void onDisburse({ amount, channel: channel || undefined, reference: reference || undefined })}
            disabled={loading || !canSubmit}
          >
            {loading ? t("saving") : t("disburse")}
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
          label={t("channel") || "Channel"}
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
        />
        <Input
          label={t("reference") || "Reference"}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
      </div>
    </Modal>
  );
};
export default DisburseLoanModal;
