// src/features/accounting/journals/pages/ListJournals.tsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listJournals, createJournal } from "../api";
import type { JournalEntryDTO } from "../types";
import { Table } from "../../../../components/ui/Table";
import { EmptyState } from "../../../../components/ui/EmptyState";
import { Button } from "../../../../components/ui/Button";
import { Modal } from "../../../../components/ui/Modal";
import JournalEntryForm from "../components/JournalEntryForm";
import HasPermission from "../../../../components/guard/HasPermission";

function totals(entry: JournalEntryDTO) {
  return entry.lines.reduce(
    (acc, l) => ({
      d: acc.d + (parseFloat(l.debit) || 0),
      c: acc.c + (parseFloat(l.credit) || 0),
    }),
    { d: 0, c: 0 }
  );
}

const ListJournals: React.FC = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["journals", { page: 1 }], queryFn: () => listJournals({ page: 1 }) });
  const rows: JournalEntryDTO[] = data?.results ?? [];

  const [open, setOpen] = useState(false);
  const post = useMutation({
    mutationFn: createJournal,
    onSuccess: () => {
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["journals"] });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Journal Entries</h1>
        <HasPermission perm="accounting.add_journalentry">
          <Button onClick={() => setOpen(true)}>New Journal Entry</Button>
        </HasPermission>
      </div>

      <Modal open={open} title="New Journal Entry" onClose={() => setOpen(false)} actions={null}>
        <JournalEntryForm onSubmit={(v) => post.mutate(v)} submitting={post.isPending} />
      </Modal>

      {isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<JournalEntryDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title="No journal entries"
              action={
                <HasPermission perm="accounting.add_journalentry">
                  <Button onClick={() => setOpen(true)}>Post first entry</Button>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: "happened_on", header: "Date" },
            { key: "reference", header: "Reference" },
            { key: "memo", header: "Memo" },
            {
              key: "total",
              header: "Total (Dr/Cr)",
              render: (r) => {
                const t = totals(r);
                return `${t.d.toFixed(2)} / ${t.c.toFixed(2)}`;
              },
            },
            {
              key: "actions",
              header: "Actions",
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <HasPermission perm="accounting.view_journalentry">
                    <Link to={`/accounting/journals/${r.id}`} className="underline">
                      View
                    </Link>
                  </HasPermission>
                </div>
              ),
            },
          ]}
        />
      )}
    </div>
  );
};
export default ListJournals;
