// src/features/dashboard/pages/Overview.tsx
import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";

import { listClients } from "../../clients/api";
import type { ClientDTO } from "../../clients/types";

import { listAttendance } from "../../attendance/api";
import type { AttendancePage } from "../../attendance/types";

import { listPTP } from "../../collections/ptp/api";
import type { PromiseToPayDTO } from "../../collections/ptp/types";

import { listCRBBatches } from "../../compliance/crb/api";
import type { CRBBatchDTO, CRBBatchPage } from "../../compliance/crb/types";

// Recharts
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

/* ===================== helpers ===================== */
function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

const Overview: React.FC = () => {
  const qc = useQueryClient();
  const today = useMemo(() => todayISO(), []);

  // Palette from tenant theme
  const palette = useMemo(
    () => ({
      primary: cssVar("--color-primary", "#4f46e5"),
      secondary: cssVar("--color-secondary", "#06b6d4"),
      ok: "hsl(142 71% 45%)",
      warn: "hsl(45 93% 47%)",
      danger: "hsl(0 84% 60%)",
      neutral: "hsl(215 20% 65%)",
    }),
    []
  );

  /* -------- data queries -------- */
  const clientsQ = useQuery({
    queryKey: ["clients", { page: 1, limit: 1 }],
    queryFn: () => listClients<ClientDTO>({ page: 1, limit: 1 }),
    staleTime: 10_000,
  });

  const attPresentQ = useQuery({
    queryKey: ["attendance", { status: "present", page: 1, limit: 1 }],
    queryFn: () => listAttendance({ status: "present", page: 1, limit: 1 }),
    staleTime: 10_000,
  });
  const attAbsentQ = useQuery({
    queryKey: ["attendance", { status: "absent", page: 1, limit: 1 }],
    queryFn: () => listAttendance({ status: "absent", page: 1, limit: 1 }),
    staleTime: 10_000,
  });
  const attLateQ = useQuery({
    queryKey: ["attendance", { status: "late", page: 1, limit: 1 }],
    queryFn: () => listAttendance({ status: "late", page: 1, limit: 1 }),
    staleTime: 10_000,
  });
  const attExcusedQ = useQuery({
    queryKey: ["attendance", { status: "excused", page: 1, limit: 1 }],
    queryFn: () => listAttendance({ status: "excused", page: 1, limit: 1 }),
    staleTime: 10_000,
  });

  const ptpDueQ = useQuery({
    queryKey: ["ptp", { expected_date: today, status: "OPEN", page: 1, limit: 5 }],
    queryFn: () => listPTP({ expected_date: today, status: "OPEN", page: 1, limit: 5 }),
    staleTime: 10_000,
  });

  const crbQ = useQuery({
    queryKey: ["crb-batches", { page: 1, limit: 5 }],
    queryFn: () => listCRBBatches({ page: 1, limit: 5 }),
    staleTime: 10_000,
  });

  /* -------- computed -------- */
  const clientsCount = clientsQ.data?.count ?? 0;
  const presentCount = (attPresentQ.data as AttendancePage | undefined)?.count ?? 0;
  const absentCount = (attAbsentQ.data as AttendancePage | undefined)?.count ?? 0;
  const lateCount = (attLateQ.data as AttendancePage | undefined)?.count ?? 0;
  const excusedCount = (attExcusedQ.data as AttendancePage | undefined)?.count ?? 0;

  const ptpRows: PromiseToPayDTO[] = ptpDueQ.data?.results ?? [];

  // ✅ Stabilize crbRows reference to satisfy exhaustive-deps
  const crbRows: CRBBatchDTO[] = useMemo(() => {
    const page = crbQ.data as CRBBatchPage | undefined;
    return page?.results ?? [];
  }, [crbQ.data]);

  // Chart: Attendance distribution donut
  const attendanceData = useMemo(
    () => [
      { name: "Present", value: presentCount, color: palette.primary },
      { name: "Absent", value: absentCount, color: palette.danger },
      { name: "Late", value: lateCount, color: palette.warn },
      { name: "Excused", value: excusedCount, color: palette.neutral },
    ],
    [presentCount, absentCount, lateCount, excusedCount, palette]
  );

  // Chart: CRB batches by status bar
  const crbStatusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of crbRows) {
      const s = (r.status || "UNKNOWN").toUpperCase();
      counts[s] = (counts[s] ?? 0) + 1;
    }
    const order = ["QUEUED", "RUNNING", "SUCCESS", "FAILED", "CANCELED", "UNKNOWN"];
    return order
      .filter((k) => counts[k])
      .map((k) => ({ status: k, count: counts[k] }));
  }, [crbRows]);

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ["clients"] });
    qc.invalidateQueries({ queryKey: ["attendance"] });
    qc.invalidateQueries({ queryKey: ["ptp"] });
    qc.invalidateQueries({ queryKey: ["crb-batches"] });
  };

  /* ===================== render ===================== */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Karibu — Welcome to LMS.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={refreshAll}>Refresh</Button>
          <Link to="/clients">
            <Button variant="secondary">Go to Clients</Button>
          </Link>
        </div>
      </div>

      {/* KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Clients" value={clientsQ.isLoading ? "…" : clientsCount} to="/clients" accent={palette.primary} />
        <StatCard label="Attendance — Present" value={attPresentQ.isLoading ? "…" : presentCount} to="/attendance?status=present" accent={palette.primary} />
        <StatCard label="Attendance — Absent" value={attAbsentQ.isLoading ? "…" : absentCount} to="/attendance?status=absent" accent={palette.danger} />
        <StatCard label="Attendance — Late/Excused" value={attLateQ.isLoading || attExcusedQ.isLoading ? "…" : lateCount + excusedCount} to="/attendance" accent={palette.warn} />
      </section>

      {/* Charts row */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Donut Attendance */}
        <div className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm col-span-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Attendance Distribution</h2>
            <span className="text-xs text-gray-500">Today</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={attendanceData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
                  {attendanceData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CRB status */}
        <div className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">CRB Batches — by Status</h2>
            <span className="text-xs text-gray-500">Latest 5</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={crbStatusCounts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill={palette.secondary} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Two-up panels: PTP & CRB table */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">PTP — Due Today</h2>
              <p className="text-xs text-gray-500">OPEN promises expected on {today}</p>
            </div>
            <Link to="/collections/ptp">
              <Button variant="secondary">View all</Button>
            </Link>
          </div>
          {ptpDueQ.isLoading ? (
            <div>Loading…</div>
          ) : (
            <>
              <Table<PromiseToPayDTO>
                data={ptpRows}
                getRowKey={(r) => r.id}
                columns={[
                  { key: "loan", header: "Loan" },
                  { key: "expected_date", header: "Expected" },
                  { key: "status", header: "Status" },
                  { key: "note", header: "Note" },
                ]}
              />
              {ptpRows.length === 0 && <p className="text-sm text-gray-500 mt-2">No OPEN PTPs due today.</p>}
            </>
          )}
        </div>

        <div className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Recent CRB Batches</h2>
              <p className="text-xs text-gray-500">Latest 5 batches</p>
            </div>
            <Link to="/compliance/crb">
              <Button variant="secondary">Open CRB</Button>
            </Link>
          </div>
          {crbQ.isLoading ? (
            <div>Loading…</div>
          ) : (
            <>
              <Table<CRBBatchDTO>
                data={crbRows}
                getRowKey={(r) => r.id}
                columns={[
                  { key: "as_of", header: "As of" },
                  { key: "provider", header: "Provider" },
                  { key: "status", header: "Status" },
                  { key: "record_count", header: "Records" },
                ]}
              />
              {crbRows.length === 0 && <p className="text-sm text-gray-500 mt-2">No batches yet.</p>}
            </>
          )}
        </div>
      </section>

      {/* Quick links */}
      <section className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm">
        <h3 className="font-semibold mb-2">Quick Links</h3>
        <div className="flex flex-wrap gap-2">
          <Link to="/attendance">
            <Button variant="secondary">Attendance</Button>
          </Link>
          <Link to="/collections/ptp">
            <Button variant="secondary">Collections — PTP</Button>
          </Link>
          <Link to="/client-documents">
            <Button variant="secondary">Client Documents</Button>
          </Link>
          <Link to="/compliance/crb">
            <Button variant="secondary">Compliance — CRB</Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Overview;

/* ===== Internal components ===== */

type StatCardProps = {
  label: string;
  value: number | string;
  to?: string;
  accent?: string;
};

const StatCard: React.FC<StatCardProps> = ({ label, value, to, accent = "#4f46e5" }) => {
  const content = (
    <div
      className="rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm"
      style={{ boxShadow: `0 1px 0 0 ${accent}20 inset`, borderTop: `3px solid ${accent}` }}
    >
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-3xl font-semibold mt-1">{value}</div>
    </div>
  );
  return to ? (
    <Link to={to} className="block hover:opacity-95 transition-opacity">
      {content}
    </Link>
  ) : (
    content
  );
};
