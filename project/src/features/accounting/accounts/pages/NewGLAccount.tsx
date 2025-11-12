// src/features/accounting/accounts/pages/NewGLAccount.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import GLAccountForm from "../components/GLAccountForm";
import { createGLAccount } from "../api";
import type { GLAccountCreate } from "../types";
import HasPermission from "../../../../components/guard/HasPermission";

const NewGLAccount: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: GLAccountCreate) => createGLAccount(payload),
    onSuccess: () => nav("/accounting/gl-accounts", { replace: true }),
  });

  return (
    <div className="card card-p space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">New GL Account</h1>
      </div>

      <HasPermission perm="accounting.add_glaccount">
        <GLAccountForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
      </HasPermission>

      <HasPermission perm="accounting.add_glaccount">
        {mut.isError && <div className="text-red-600 text-sm">Failed to create account</div>}
      </HasPermission>
    </div>
  );
};
export default NewGLAccount;
