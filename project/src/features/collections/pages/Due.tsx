import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listPTP, markPTP } from '../ptp/api';
import type { PromiseToPayDTO, PTPStatus } from '../ptp/types';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';

function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const Due: React.FC = () => {
  const qc = useQueryClient();
  const [date, setDate] = useState<string>(todayISO());

  const ptpQ = useQuery({
    queryKey: ['ptp-due', { expected_date: date }],
    queryFn: () => listPTP({ expected_date: date, status: 'OPEN', page: 1, limit: 50 }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const [editStatus, setEditStatus] = useState<Record<string, PTPStatus>>({});
  const mMark = useMutation({
    mutationFn: (p: { id: string; status: PTPStatus }) => markPTP(p.id, { status: p.status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ptp-due'] }),
  });

  const rows: PromiseToPayDTO[] = useMemo(() => ptpQ.data?.results ?? [], [ptpQ.data]);

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-semibold">Collections — Due</h1>
        <div className="flex items-end gap-2">
          <label className="grid">
            <span className="text-sm text-gray-600">Due on</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border rounded px-3 py-2"
            />
          </label>
          <Button onClick={() => qc.invalidateQueries({ queryKey: ['ptp-due'] })}>Refresh</Button>
        </div>
      </header>

      {ptpQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <div className="bg-white rounded-xl shadow p-4">
          <Table<PromiseToPayDTO>
            data={rows}
            getRowKey={(r) => r.id}
            columns={[
              { key: 'loan', header: 'Loan ID' },
              { key: 'expected_date', header: 'Expected Date' },
              { key: 'status', header: 'Status' },
              { key: 'note', header: 'Note' },
              {
                key: 'actions',
                header: 'Mark',
                render: (r) => {
                  const current = editStatus[r.id] ?? r.status;
                  return (
                    <div className="flex items-center gap-2">
                      <select
                        className="border rounded px-2 py-1 text-sm"
                        value={current}
                        onChange={(e) =>
                          setEditStatus((s) => ({ ...s, [r.id]: e.target.value as PTPStatus }))
                        }
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="KEPT">KEPT</option>
                        <option value="BROKEN">BROKEN</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                      {/* Removed unsupported `size` prop on Button */}
                      <Button
                        onClick={() => mMark.mutate({ id: r.id, status: current })}
                        disabled={mMark.isPending}
                        className="px-2 py-1 text-sm"
                      >
                        {mMark.isPending ? 'Saving…' : 'Apply'}
                      </Button>
                    </div>
                  );
                },
              },
            ]}
          />
          {rows.length === 0 && (
            <p className="text-gray-600 mt-3 text-sm">No OPEN PTPs due on the selected date.</p>
          )}
        </div>
      )}
    </section>
  );
};

export default Due;
