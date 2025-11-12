// src/features/accounting/journals/components/JournalEntryForm.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Input } from "../../../../components/ui/Input";
import { Select } from "../../../../components/ui/Select";
import { Button } from "../../../../components/ui/Button";
import { listGLAccounts } from "../../accounts/api";
import type { GLAccountDTO } from "../../accounts/types";
import type { JournalEntryCreate, JournalLineCreate } from "../types";
import type { Option } from "../../../../components/ui/Select";

interface Props {
  onSubmit(values: JournalEntryCreate): Promise<void> | void;
  submitting?: boolean;
}

const JournalEntryForm: React.FC<Props> = ({ onSubmit, submitting }) => {
  const [header, setHeader] = useState<{ happened_on: string; reference: string; memo: string }>({
    happened_on: "",
    reference: "",
    memo: "",
  });
  const [accounts, setAccounts] = useState<GLAccountDTO[]>([]);
  useEffect(() => {
    listGLAccounts({ page: 1 })
      .then((p) => setAccounts(p.results))
      .catch(() => setAccounts([]));
  }, []);
  const accountOptions: Option[] = useMemo(
    () => accounts.map((a) => ({ value: a.id, label: `${a.code} — ${a.name}` })),
    [accounts]
  );

  const [lines, setLines] = useState<JournalLineCreate[]>([
    { account: "" as unknown as string, debit: "0", credit: "0", memo: "" },
    { account: "" as unknown as string, debit: "0", credit: "0", memo: "" },
  ]);

  const addLine = () =>
    setLines((s) => [...s, { account: "" as unknown as string, debit: "0", credit: "0", memo: "" }]);
  const removeLine = (idx: number) => setLines((s) => s.filter((_, i) => i !== idx));
  const setLine = <K extends keyof JournalLineCreate>(i: number, k: K, val: JournalLineCreate[K]) =>
    setLines((s) => s.map((row, idx) => (idx === i ? { ...row, [k]: val } : row)));

  const totals = useMemo(() => {
    const d = lines.reduce((sum, l) => sum + (parseFloat(l.debit ?? "0") || 0), 0);
    const c = lines.reduce((sum, l) => sum + (parseFloat(l.credit ?? "0") || 0), 0);
    return { debit: d, credit: c, balanced: Math.abs(d - c) < 0.0001 };
  }, [lines]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload: JournalEntryCreate = {
      happened_on: header.happened_on,
      reference: header.reference || undefined,
      memo: header.memo || undefined,
      lines: lines.map((l) => ({
        account: l.account,
        debit: l.debit && l.debit !== "0" ? l.debit : undefined,
        credit: l.credit && l.credit !== "0" ? l.credit : undefined,
        memo: l.memo || undefined,
      })),
    };
    void onSubmit(payload);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Date"
          type="date"
          value={header.happened_on}
          onChange={(e) => setHeader((s) => ({ ...s, happened_on: e.target.value }))}
          required
        />
        <Input label="Reference" value={header.reference} onChange={(e) => setHeader((s) => ({ ...s, reference: e.target.value }))} />
        <Input label="Memo" value={header.memo} onChange={(e) => setHeader((s) => ({ ...s, memo: e.target.value }))} />
      </div>

      <div className="border rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 bg-gray-50 text-sm text-gray-600 px-3 py-2">
          <div className="col-span-5">Account</div>
          <div className="col-span-2 text-right">Debit</div>
          <div className="col-span-2 text-right">Credit</div>
          <div className="col-span-2">Memo</div>
          <div className="col-span-1" />
        </div>

        {lines.map((l, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center px-3 py-2 border-t">
            <div className="col-span-5">
              <Select
                options={accountOptions}
                value={l.account as unknown as string}
                onChange={(e) => setLine(i, "account", e.target.value as string)}
              />
            </div>
            <div className="col-span-2">
              <Input type="number" step="0.01" min="0" value={l.debit ?? "0"} onChange={(e) => setLine(i, "debit", e.target.value)} />
            </div>
            <div className="col-span-2">
              <Input type="number" step="0.01" min="0" value={l.credit ?? "0"} onChange={(e) => setLine(i, "credit", e.target.value)} />
            </div>
            <div className="col-span-2">
              <Input value={l.memo ?? ""} onChange={(e) => setLine(i, "memo", e.target.value)} />
            </div>
            <div className="col-span-1 text-right">
              <button type="button" className="text-red-600 underline" onClick={() => removeLine(i)}>
                Remove
              </button>
            </div>
          </div>
        ))}

        <div className="px-3 py-2 border-t text-sm flex items-center justify-between">
          <button type="button" className="underline" onClick={addLine}>
            + Add line
          </button>
          <div className={`${totals.balanced ? "text-green-700" : "text-red-700"} font-medium`}>
            Totals: Debit {totals.debit.toFixed(2)} / Credit {totals.credit.toFixed(2)} {totals.balanced ? "(balanced)" : "(not balanced)"}
          </div>
        </div>
      </div>

      <Button type="submit" disabled={submitting || !totals.balanced}>
        {submitting ? "Posting…" : "Post Entry"}
      </Button>
    </form>
  );
};
export default JournalEntryForm;
