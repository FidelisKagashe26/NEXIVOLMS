// features/branches/pages/NewBranch.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createBranch } from "../api";
import BranchForm from "../components/BranchForm";
import type { BranchCreate } from "../types";

const NewBranch: React.FC = () => {
  const nav = useNavigate();

  const createMut = useMutation({
    mutationFn: (payload: BranchCreate) => createBranch(payload),
    onSuccess: () => nav("/branches", { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Branch</h1>
      <BranchForm
        onSubmit={(v) => createMut.mutate(v)}
        submitting={createMut.isPending}
      />
    </div>
  );
};

export default NewBranch;
