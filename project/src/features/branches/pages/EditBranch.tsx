// features/branches/pages/EditBranch.tsx
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getBranch, updateBranch } from "../api";
import BranchForm from "../components/BranchForm";
import type { BranchCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

const EditBranch: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const branchQ = useQuery({
    queryKey: ["branch", id],
    queryFn: () => getBranch(id!),
    enabled: !!id,
    staleTime: 10_000,
  });

  const updateMut = useMutation({
    mutationFn: (payload: BranchCreate) => updateBranch(id!, payload),
    onSuccess: () => nav("/branches", { replace: true }),
  });

  if (!id) return <div className="text-red-600 text-sm">{t("invalid_branch_id") || "Invalid branch id"}</div>;
  if (branchQ.isLoading || !branchQ.data) return <div>{t("loading") || "Loading…"}</div>;

  const initial: BranchCreate = { name: branchQ.data.name, code: branchQ.data.code };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">{t("edit_branch") || "Edit Branch"}</h1>
      <BranchForm
        initial={initial}
        onSubmit={(v) => updateMut.mutate(v)}
        submitting={updateMut.isPending}
      />
    </div>
  );
};

export default EditBranch;
