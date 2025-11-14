// src/features/dashboard/pages/Overview.tsx
import React, { useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useI18n } from "@/i18n/useI18n";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";

/* ========== Theme helpers ========== */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/* ========== Filters & DTOs ========== */
type DateQuick = "today" | "this_week" | "this_month" | "last_3_months" | "ytd" | "custom";
type Filters = {
  date_quick: DateQuick;
  date_from?: string | null;
  date_to?: string | null;
  branch?: string | null;
  product?: string | null;
  officer?: string | null;
};

type KPIResponse = {
  total_active_loans: number;
  portfolio_outstanding: number;
  disbursed_today: number;
  disbursed_month: number;
  collected_today: number;
  collected_month: number;
  par_gt_30: number;
  npl_gt_90: number;
  active_clients: number;
};

type TrendPoint = { period: string; disbursed: number; repaid?: number };
type AgingBucket = { bucket: "0-30" | "31-60" | "61-90" | ">90"; amount: number };
type KV = { name: string; value: number };

type LoanLite = {
  id: string;
  client: string;
  amount: number;
  product: string;
  officer?: string | null;
};

type RepaymentLite = {
  id: string;
  loan: string;
  client: string;
  due_date: string;
  amount_due: number;
};

type Branch = { id: string; name: string };
type LoanProduct = { id: string; name: string };
type Officer = { id: string; name: string };

/* ========== Fetch helpers ========== */
function paramsOf(f: Filters) {
  const p: Record<string, string> = {};
  p.date_quick = f.date_quick;
  if (f.date_quick === "custom") {
    if (f.date_from) p.date_from = f.date_from;
    if (f.date_to) p.date_to = f.date_to;
  }
  if (f.branch) p.branch = f.branch;
  if (f.product) p.product = f.product;
  if (f.officer) p.officer = f.officer;
  return p;
}

async function getSummary(f: Filters) {
  const { data } = await api.get<KPIResponse>("/api/v1/dashboard/summary", { params: paramsOf(f) });
  return data;
}
async function getTrends(f: Filters) {
  const { data } = await api.get<{ months: TrendPoint[]; repay_vs_disburse: TrendPoint[] }>(
    "/api/v1/dashboard/trends",
    { params: paramsOf(f) }
  );
  return data;
}
async function getAging(f: Filters) {
  const { data } = await api.get<{ buckets: AgingBucket[] }>("/api/v1/dashboard/aging", { params: paramsOf(f) });
  return data;
}
async function getByBranch(f: Filters) {
  const { data } = await api.get<{ rows: KV[] }>("/api/v1/dashboard/by_branch", { params: paramsOf(f) });
  return data.rows;
}
async function getByProduct(f: Filters) {
  const { data } = await api.get<{ rows: KV[] }>("/api/v1/dashboard/by_product", { params: paramsOf(f) });
  return data.rows;
}

async function getPendingApproval(f: Filters) {
  const { data } = await api.get<{ results: LoanLite[] }>("/api/v1/dashboard/pending_approval", { params: paramsOf(f) });
  return data.results;
}
async function getDisbPending(f: Filters) {
  const { data } = await api.get<{ results: LoanLite[] }>("/api/v1/dashboard/disbursement_pending", { params: paramsOf(f) });
  return data.results;
}
async function getKYCPending(f: Filters) {
  const { data } = await api.get<{ results: { client: string; missing: string[] }[] }>(
    "/api/v1/dashboard/kyc_pending",
    { params: paramsOf(f) }
  );
  return data.results;
}
async function getArrearsTop(f: Filters) {
  const { data } = await api.get<{ results: LoanLite[] }>("/api/v1/dashboard/arrears_top", { params: paramsOf(f) });
  return data.results;
}
async function getUpcomingRepayments(f: Filters) {
  const { data } = await api.get<{ results: RepaymentLite[] }>(
    "/api/v1/dashboard/upcoming_repayments",
    { params: { ...paramsOf(f), days: 7 } }
  );
  return data.results;
}

async function listBranches() {
  const { data } = await api.get<{ results: Branch[] }>("/api/v1/branches", { params: { limit: 200 } });
  return data.results;
}
async function listProducts() {
  const { data } = await api.get<{ results: LoanProduct[] }>("/api/v1/loan_products", { params: { limit: 200 } });
  return data.results;
}
async function listOfficers() {
  const { data } = await api.get<{ results: Officer[] }>("/api/v1/officers", { params: { limit: 200 } });
  return data.results;
}

/* Actions */
async function approveLoan(id: string) {
  await api.post(`/api/v1/loans/${id}/approve`);
}
async function rejectLoan(id: string) {
  await api.post(`/api/v1/loans/${id}/reject`);
}

/* ========== Component ========== */
const Overview: React.FC = () => {
  const { t } = useI18n("common");
  const qc = useQueryClient();

  const palette = useMemo(
    () => ({
      primary: cssVar("--color-primary", "#4f46e5"),
      secondary: cssVar("--color-secondary", "#0ea5e9"),
      ok: "hsl(142 71% 45%)",
      warn: "hsl(45 93% 47%)",
      danger: "hsl(0 84% 60%)",
      muted: "hsl(215 20% 65%)",
    }),
    []
  );

  /* Filters state */
  const [filters, setFilters] = useState<Filters>({
    date_quick: "this_month",
    date_from: null,
    date_to: null,
    branch: null,
    product: null,
    officer: null,
  });

  const branchesQ = useQuery({ queryKey: ["branches"], queryFn: listBranches, staleTime: 5 * 60_000 });
  const productsQ = useQuery({ queryKey: ["loan_products"], queryFn: listProducts, staleTime: 5 * 60_000 });
  const officersQ = useQuery({ queryKey: ["officers"], queryFn: listOfficers, staleTime: 5 * 60_000 });

  /* Data */
  const summaryQ = useQuery({ queryKey: ["dash-summary", filters], queryFn: () => getSummary(filters), staleTime: 20_000 });
  const trendsQ = useQuery({ queryKey: ["dash-trends", filters], queryFn: () => getTrends(filters), staleTime: 20_000 });
  const agingQ = useQuery({ queryKey: ["dash-aging", filters], queryFn: () => getAging(filters), staleTime: 20_000 });
  const byBranchQ = useQuery({ queryKey: ["dash-by-branch", filters], queryFn: () => getByBranch(filters), staleTime: 20_000 });
  const byProductQ = useQuery({ queryKey: ["dash-by-product", filters], queryFn: () => getByProduct(filters), staleTime: 20_000 });

  const pendingApprovalQ = useQuery({ queryKey: ["dash-pending-approval", filters], queryFn: () => getPendingApproval(filters), staleTime: 10_000 });
  const disbPendingQ = useQuery({ queryKey: ["dash-disb-pending", filters], queryFn: () => getDisbPending(filters), staleTime: 10_000 });
  const kycPendingQ = useQuery({ queryKey: ["dash-kyc-pending", filters], queryFn: () => getKYCPending(filters), staleTime: 10_000 });
  const arrearsTopQ = useQuery({ queryKey: ["dash-arrears-top", filters], queryFn: () => getArrearsTop(filters), staleTime: 10_000 });
  const upcomingRepayQ = useQuery({ queryKey: ["dash-upcoming-repay", filters], queryFn: () => getUpcomingRepayments(filters), staleTime: 10_000 });

  /* Derived */
  const kpis = summaryQ.data;
  const months = trendsQ.data?.months ?? [];
  const rvD = trendsQ.data?.repay_vs_disburse ?? [];
  const aging = agingQ.data?.buckets ?? [];
  const brPerf = byBranchQ.data ?? [];
  const prPerf = byProductQ.data ?? [];

  const refreshAll = useCallback(() => {
    qc.invalidateQueries({
      predicate: (q) =>
        typeof q.queryKey[0] === "string" &&
        (q.queryKey[0] as string).startsWith("dash-"),
    });
  }, [qc]);

  /* Render */
  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">{t("dashboard")}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/loans/new">
            <Button
              className="h-8 px-3 text-xs"
              style={{ background: palette.primary, borderColor: palette.primary, color: "#fff" }}
            >
              {t("qa_new_app")}
            </Button>
          </Link>
          <Link to="/collections/import">
            <Button
              variant="secondary"
              className="h-8 px-3 text-xs"
              style={{ borderColor: palette.secondary }}
            >
              {t("qa_bulk_repay")}
            </Button>
          </Link>
          <Link to="/collections/reminders">
            <Button
              variant="secondary"
              className="h-8 px-3 text-xs"
              style={{ borderColor: palette.secondary }}
            >
              {t("qa_bulk_sms")}
            </Button>
          </Link>
          <Button
            variant="secondary"
            className="h-8 px-3 text-xs"
            onClick={refreshAll}
            style={{ borderColor: palette.secondary }}
          >
            {t("qa_refresh")}
          </Button>
        </div>
      </div>

      {/* Filters bar */}
      <FiltersBar
        palette={palette}
        filters={filters}
        onChange={setFilters}
        branches={branchesQ.data ?? []}
        products={productsQ.data ?? []}
        officers={officersQ.data ?? []}
        t={t}
      />

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t("kpi_active_loans")} value={kpis?.total_active_loans ?? "…"} accent={palette.primary} />
        <StatCard label={t("kpi_portfolio")} value={fmtTZS(kpis?.portfolio_outstanding)} accent={palette.primary} />
        <StatCard label={t("kpi_disb")} value={fmtPair(kpis?.disbursed_today, kpis?.disbursed_month)} accent={palette.secondary} />
        <StatCard label={t("kpi_collected")} value={fmtPair(kpis?.collected_today, kpis?.collected_month)} accent={palette.secondary} />
        <StatCard label={t("kpi_par")} value={fmtPct(kpis?.par_gt_30)} accent={palette.warn} />
        <StatCard label={t("kpi_npl")} value={fmtPct(kpis?.npl_gt_90)} accent={palette.danger} />
        <StatCard label={t("kpi_active_clients")} value={kpis?.active_clients ?? "…"} accent={palette.primary} />
      </section>

      {/* Charts Row 1 */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title={t("chart_disb_trend")} subtitle={t("last_months")}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={months}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="disbursed" fill={palette.primary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title={t("chart_rvd")}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rvD}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="disbursed" name={t("disbursed")} fill={palette.primary} radius={[6, 6, 0, 0]} />
                <Bar dataKey="repaid" name={t("repaid")} fill={palette.secondary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      {/* Charts Row 2 */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title={t("chart_aging")} subtitle={t("aging_buckets")}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aging.map(a => ({ ...a, label: a.bucket }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill={palette.primary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title={t("perf_branch")}>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={brPerf}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={palette.primary} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title={t("perf_product")}>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prPerf}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={palette.primary} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>

      {/* Attention Items */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title={t("pending_approval")}>
          {pendingApprovalQ.isLoading ? (
            <div>{t("loading")}</div>
          ) : (
            <Table<LoanLite>
              data={pendingApprovalQ.data ?? []}
              getRowKey={(r) => r.id}
              columns={[
                { key: "client", header: t("client") },
                { key: "amount", header: t("amount"), render: (row) => fmtTZS(row.amount) },
                { key: "product", header: t("product") },
                { key: "officer", header: t("officer") },
                {
                  key: "id",
                  header: t("actions"),
                  render: (row) => (
                    <div className="flex gap-2">
                      <Button
                        className="h-7 px-2 text-xs"
                        onClick={async () => { await onApprove(row.id); }}
                        style={{ background: palette.primary, borderColor: palette.primary, color: "#fff" }}
                      >
                        {t("approve")}
                      </Button>
                      <Button
                        className="h-7 px-2 text-xs"
                        variant="secondary"
                        onClick={async () => { await onReject(row.id); }}
                        style={{ borderColor: palette.secondary }}
                      >
                        {t("reject")}
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </Card>

        <Card title={t("disb_pending")}>
          {disbPendingQ.isLoading ? (
            <div>{t("loading")}</div>
          ) : (
            <Table<LoanLite>
              data={disbPendingQ.data ?? []}
              getRowKey={(r) => r.id}
              columns={[
                { key: "client", header: t("client") },
                { key: "amount", header: t("amount"), render: (row) => fmtTZS(row.amount) },
                { key: "product", header: t("product") },
                { key: "officer", header: t("officer") },
              ]}
            />
          )}
        </Card>

        <Card title={t("kyc_pending")}>
          {kycPendingQ.isLoading ? (
            <div>{t("loading")}</div>
          ) : (
            <ul className="text-sm space-y-2">
              {(kycPendingQ.data ?? []).map((row, i) => (
                <li key={i} className="flex items-center justify-between border-b pb-2">
                  <span className="truncate">
                    <strong>{row.client}</strong>{" "}
                    <span className="text-gray-500">{t("missing")}: {row.missing.join(", ")}</span>
                  </span>
                  <Link
                    to={`/clients/${encodeURIComponent(row.client)}`}
                    className="text-xs underline"
                    style={{ color: palette.secondary }}
                  >
                    {t("open_client")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={t("arrears")}>
          {arrearsTopQ.isLoading ? (
            <div>{t("loading")}</div>
          ) : (
            <Table<LoanLite>
              data={arrearsTopQ.data ?? []}
              getRowKey={(r) => r.id}
              columns={[
                { key: "client", header: t("client") },
                { key: "amount", header: t("overdue_amt"), render: (row) => fmtTZS(row.amount) },
                { key: "product", header: t("product") },
              ]}
            />
          )}
        </Card>

        <Card title={t("upcoming")}>
          {upcomingRepayQ.isLoading ? (
            <div>{t("loading")}</div>
          ) : (
            <Table<RepaymentLite>
              data={upcomingRepayQ.data ?? []}
              getRowKey={(r) => r.id}
              columns={[
                { key: "client", header: t("client") },
                { key: "loan", header: t("loan") },
                { key: "due_date", header: t("due_date") },
                { key: "amount_due", header: t("amount_due"), render: (row) => fmtTZS(row.amount_due) },
              ]}
            />
          )}
        </Card>
      </section>

      {/* Export / Snapshot */}
      <Card title={t("export_title")}>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" className="h-8 px-3 text-xs" style={{ borderColor: palette.secondary }}>
            {t("export_pdf")}
          </Button>
          <Button variant="secondary" className="h-8 px-3 text-xs" style={{ borderColor: palette.secondary }}>
            {t("export_xlsx")}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Overview;

/* ========== Small components ========== */
function Card(props: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="font-semibold">{props.title}</h2>
        {props.subtitle && <p className="text-xs text-gray-500">{props.subtitle}</p>}
      </div>
      {props.children}
    </div>
  );
}

function fmtTZS(n?: number) {
  if (typeof n !== "number") return "…";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(n);
  } catch {
    return `TZS ${Math.round(n).toLocaleString()}`;
  }
}
function fmtPct(n?: number) {
  if (typeof n !== "number") return "…";
  return `${(Math.round(n * 10) / 10).toFixed(1)}%`;
}
function fmtPair(a?: number, b?: number) {
  const A = typeof a === "number" ? fmtTZS(a) : "…";
  const B = typeof b === "number" ? fmtTZS(b) : "…";
  return `${A} / ${B}`;
}

type StatCardProps = { label: string; value: number | string; accent?: string };
const StatCard: React.FC<StatCardProps> = ({ label, value, accent = "#4f46e5" }) => {
  return (
    <div
      className="rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm"
      style={{ boxShadow: `0 1px 0 0 ${accent}20 inset`, borderTop: `3px solid ${accent}` }}
    >
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-3xl font-semibold mt-1">{value}</div>
    </div>
  );
};

/* ========== Filters Bar ========== */
function FiltersBar(props: {
  palette: { primary: string; secondary: string };
  filters: Filters;
  onChange: (f: Filters) => void;
  branches: Branch[];
  products: LoanProduct[];
  officers: Officer[];
  t: (k: string) => string;
}) {
  const { palette, filters, onChange, branches, products, officers, t } = props;

  return (
    <div className="rounded-xl border bg-white dark:bg-gray-900 p-4 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {/* Date quick */}
        <div>
          <label className="text-xs text-gray-500 block mb-1">{t("f_date")}</label>
          <select
            value={filters.date_quick}
            onChange={(e) => onChange({ ...filters, date_quick: e.target.value as DateQuick })}
            className="w-full rounded-md border px-2 py-1.5 bg-white dark:bg-[#101318] dark:border-gray-800"
          >
            <option value="today">{t("f_today")}</option>
            <option value="this_week">{t("f_week")}</option>
            <option value="this_month">{t("f_month")}</option>
            <option value="last_3_months">{t("f_3m")}</option>
            <option value="ytd">{t("f_ytd")}</option>
            <option value="custom">{t("f_custom")}</option>
          </select>
        </div>

        {/* Custom dates */}
        <div>
          <label className="text-xs text-gray-500 block mb-1">{t("f_from")}</label>
          <input
            type="date"
            value={filters.date_from ?? ""}
            onChange={(e) => onChange({ ...filters, date_quick: "custom", date_from: e.target.value })}
            className="w-full rounded-md border px-2 py-1.5 bg-white dark:bg-[#101318] dark:border-gray-800"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">{t("f_to")}</label>
          <input
            type="date"
            value={filters.date_to ?? ""}
            onChange={(e) => onChange({ ...filters, date_quick: "custom", date_to: e.target.value })}
            className="w-full rounded-md border px-2 py-1.5 bg-white dark:bg-[#101318] dark:border-gray-800"
          />
        </div>

        {/* Branch */}
        <div>
          <label className="text-xs text-gray-500 block mb-1">{t("f_branch")}</label>
          <select
            value={filters.branch ?? ""}
            onChange={(e) => onChange({ ...filters, branch: e.target.value || null })}
            className="w-full rounded-md border px-2 py-1.5 bg-white dark:bg-[#101318] dark:border-gray-800"
          >
            <option value="">{t("all")}</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        {/* Product */}
        <div>
          <label className="text-xs text-gray-500 block mb-1">{t("f_product")}</label>
          <select
            value={filters.product ?? ""}
            onChange={(e) => onChange({ ...filters, product: e.target.value || null })}
            className="w-full rounded-md border px-2 py-1.5 bg-white dark:bg-[#101318] dark:border-gray-800"
          >
            <option value="">{t("all")}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Officer */}
        <div className="md:col-span-2">
          <label className="text-xs text-gray-500 block mb-1">{t("f_officer")}</label>
          <select
            value={filters.officer ?? ""}
            onChange={(e) => onChange({ ...filters, officer: e.target.value || null })}
            className="w-full rounded-md border px-2 py-1.5 bg-white dark:bg-[#101318] dark:border-gray-800"
          >
            <option value="">{t("all")}</option>
            {officers.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-xs mt-3">
        <span style={{ color: palette.secondary }}>{t("filter_hint")}</span>
      </div>
    </div>
  );
}
