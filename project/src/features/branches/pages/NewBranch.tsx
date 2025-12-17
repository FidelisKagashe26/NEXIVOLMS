// features/branches/pages/NewBranch.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createBranch } from "../api";
import BranchForm from "../components/BranchForm";
import type { BranchCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

const NewBranch: React.FC = () => {
  const nav = useNavigate();
  const { t } = useI18n("common");

  const createMut = useMutation({
    mutationFn: (payload: BranchCreate) => createBranch(payload),
    onSuccess: () => nav("/branches", { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">{t("new_branch") || "New Branch"}</h1>
      <BranchForm
        onSubmit={(v) => createMut.mutate(v)}
        submitting={createMut.isPending}
      />
    </div>
  );
};

export default NewBranch;
