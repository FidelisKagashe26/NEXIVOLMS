// src/features/accounting/trialBalance/pages/TrialBalance.tsx
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import HasPermission from "@/components/guard/HasPermission";
import { getTrialBalance, type TrialBalanceDTO } from "../api";

const TrialBalance: React.FC = () => {
  const [dateTo, setDateTo] = useState<string>("");

  const tbQ = useQuery<TrialBalanceDTO>({
    queryKey: ["trial-balance", { date_to: dateTo || undefined }],
    queryFn: () => getTrialBalance({ date_to: dateTo || undefined }),
  });

  return (
    <HasPermission anyOf={["accounting.view_journalentry", "accounting.view_glaccount"]}>
      <div className="space-y-4">
        <div className="card card-p">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-1">As of (date_to)</label>
              <input
                className="w-full border rounded-lg px-3 py-2"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <button
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
              onClick={() => tbQ.refetch()}
              disabled={tbQ.isFetching}
            >
              {tbQ.isFetching ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        <div className="card card-p">
          <h1 className="text-xl font-semibold mb-3">
            Trial Balance {tbQ.data?.as_of ? `— ${tbQ.data.as_of}` : ""}
          </h1>

          {tbQ.isLoading || !tbQ.data ? (
            <div>Loading…</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="px-3 py-2">Code</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2 text-right">Debit</th>
                    <th className="px-3 py-2 text-right">Credit</th>
                    <th className="px-3 py-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {tbQ.data.rows.map((r) => (
                    <tr key={r.account.id} className="border-t">
                      <td className="px-3 py-2">{r.account.code}</td>
                      <td className="px-3 py-2">{r.account.name}</td>
                      <td className="px-3 py-2">{r.account.type}</td>
                      <td className="px-3 py-2 text-right">{parseFloat(r.debit).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right">{parseFloat(r.credit).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right">{parseFloat(r.balance).toFixed(2)}</td>
                    </tr>
                  ))}
                  <tr className="border-t font-semibold">
                    <td className="px-3 py-2" colSpan={3}>
                      Totals
                    </td>
                    <td className="px-3 py-2 text-right">
                      {parseFloat(tbQ.data.totals.debit).toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {parseFloat(tbQ.data.totals.credit).toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {parseFloat(tbQ.data.totals.balance).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </HasPermission>
  );
};

export default TrialBalance;
