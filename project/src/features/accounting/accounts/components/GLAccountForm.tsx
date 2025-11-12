// src/features/accounting/accounts/components/GLAccountForm.tsx
import React, { useMemo, useState } from "react";
import { Input } from "../../../../components/ui/Input";
import { Select } from "../../../../components/ui/Select";
import { Button } from "../../../../components/ui/Button";
import type { GLAccountCreate, AccountType } from "../types";
import type { Option } from "../../../../components/ui/Select";

const typeOptions: Option[] = [
  { value: "ASSET", label: "Asset" },
  { value: "LIABILITY", label: "Liability" },
  { value: "EQUITY", label: "Equity" },
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
];

interface Props {
  initial?: GLAccountCreate;
  onSubmit(values: GLAccountCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: GLAccountCreate = { code: "", name: "", type: "ASSET", is_contra: false, parent_code: "" };

const GLAccountForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<GLAccountCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof GLAccountCreate>(k: K, val: GLAccountCreate[K]) => setV((s) => ({ ...s, [k]: val }));

  const isContraChecked = useMemo(() => Boolean(v.is_contra), [v.is_contra]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit(v);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Code" value={v.code} onChange={(e) => set("code", e.target.value)} required />
        <Input label="Name" value={v.name} onChange={(e) => set("name", e.target.value)} required />
        <Select
          label="Type"
          value={v.type}
          onChange={(e) => set("type", e.target.value as AccountType)}
          options={typeOptions}
        />
        <Input label="Parent Code" value={v.parent_code ?? ""} onChange={(e) => set("parent_code", e.target.value)} />
      </div>

      <label className="inline-flex items-center gap-2">
        <input type="checkbox" checked={isContraChecked} onChange={(e) => set("is_contra", e.target.checked)} />
        <span>Contra account</span>
      </label>

      <div>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
};
export default GLAccountForm;
