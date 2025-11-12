// src/features/accounting/journals/pages/ViewJournal.tsx
import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getJournal } from "../api";
import type { JournalEntryDTO } from "../types";
import HasPermission from "../../../../components/guard/HasPermission";

const ViewJournal: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({ queryKey: ["journal", id], queryFn: () => getJournal(id!), enabled: Boolean(id) });

  if (isLoading || !data) return <div>Loading…</div>;
  const entry: JournalEntryDTO = data;

  const totalD = entry.lines.reduce((s, l) => s + (parseFloat(l.debit) || 0), 0);
  const totalC = entry.lines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0);

  return (
    <HasPermission perm="accounting.view_journalentry">
      <div className="space-y-4">
        <div className="card card-p">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-500">Date</div>
              <div>{entry.happened_on}</div>
            </div>
            <div>
              <div className="text-gray-500">Reference</div>
              <div>{entry.reference ?? "-"}</div>
            </div>
            <div>
              <div className="text-gray-500">Memo</div>
              <div>{entry.memo ?? "-"}</div>
            </div>
            <div>
              <div className="text-gray-500">ID</div>
              <div>{entry.id}</div>
            </div>
          </div>
        </div>

        <div className="card card-p">
          <div className="text-sm text-gray-600 mb-2">Lines</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600">
                  <th className="px-3 py-2">Account ID</th>
                  <th className="px-3 py-2 text-right">Debit</th>
                  <th className="px-3 py-2 text-right">Credit</th>
                  <th className="px-3 py-2">Memo</th>
                </tr>
              </thead>
              <tbody>
                {entry.lines.map((line) => (
                  <tr key={line.id} className="border-t">
                    <td className="px-3 py-2">{line.account}</td>
                    <td className="px-3 py-2 text-right">{parseFloat(line.debit).toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">{parseFloat(line.credit).toFixed(2)}</td>
                    <td className="px-3 py-2">{line.memo ?? ""}</td>
                  </tr>
                ))}
                <tr className="border-t font-semibold">
                  <td className="px-3 py-2 text-right">Totals</td>
                  <td className="px-3 py-2 text-right">{totalD.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">{totalC.toFixed(2)}</td>
                  <td className="px-3 py-2" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </HasPermission>
  );
};
export default ViewJournal;
