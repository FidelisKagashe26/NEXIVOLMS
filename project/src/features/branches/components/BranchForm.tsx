// features/branches/components/BranchForm.tsx
import React from "react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import type { BranchCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

type Props = {
  initial?: Partial<BranchCreate>;
  onSubmit: (values: BranchCreate) => Promise<void> | void;
  submitting?: boolean;
};

const defaults: BranchCreate = { name: "", code: "" };

const BranchForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");
  const [v, setV] = React.useState<BranchCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof BranchCreate>(k: K, val: BranchCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); void onSubmit(v); }}
      className="space-y-4 tone-form"
    >
      <style>{`
        .tone-form input[type="checkbox"] { accent-color: ${PRIMARY}; }
      `}</style>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t("branch_name") || t("name")}
          value={v.name}
          onChange={(e) => set("name", e.target.value)}
          required
          className={toneInput}
        />
        <Input
          label={t("branch_code") || t("code")}
          value={v.code}
          onChange={(e) => set("code", e.target.value)}
          required
          className={toneInput}
        />
      </div>

      <Button type="submit" disabled={submitting} style={{ background: PRIMARY, color: "#fff" }}>
        {submitting ? (t("saving") || "Saving…") : (t("save") || "Save")}
      </Button>
    </form>
  );
};

export default BranchForm;
