// features/branches/components/BranchForm.tsx
import React from "react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import type { BranchCreate } from "../types";

type Props = {
  initial?: Partial<BranchCreate>;
  onSubmit: (values: BranchCreate) => Promise<void> | void;
  submitting?: boolean;
};

const defaults: BranchCreate = { name: "", code: "" };

const BranchForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = React.useState<BranchCreate>({
    ...defaults,
    ...(initial ?? {}),
  });

  const set = <K extends keyof BranchCreate>(k: K, val: BranchCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit(v);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Name"
          value={v.name}
          onChange={(e) => set("name", e.target.value)}
          required
        />
        <Input
          label="Code"
          value={v.code}
          onChange={(e) => set("code", e.target.value)}
          required
        />
      </div>
      <Button type="submit" disabled={submitting}>
        {submitting ? "Saving…" : "Save"}
      </Button>
    </form>
  );
};

export default BranchForm;
