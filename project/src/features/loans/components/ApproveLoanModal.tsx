import React from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";

interface Props {
  open: boolean;
  onClose(): void;
  onApprove(): Promise<void> | void;
  loading?: boolean;
}
const ApproveLoanModal: React.FC<Props> = ({ open, onClose, onApprove, loading }) => {
  const { t } = useI18n("common");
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
          <Button onClick={() => void onApprove()} disabled={loading}>
            {loading ? t("saving") : t("approve")}
          </Button>
        </>
      }
    >
      <p>{t("approve_loan_prompt")}</p>
    </Modal>
  );
};
export default ApproveLoanModal;
