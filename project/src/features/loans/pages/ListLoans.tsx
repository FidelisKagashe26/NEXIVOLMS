import React from "react";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { listLoans, deleteLoan } from "../api";
import type { LoanDTO } from "../types";
import { Table } from "../../../components/ui/Table";
import { EmptyState } from "../../../components/ui/EmptyState";
import HasPermission from "../../../components/guard/HasPermission";
import { fmt } from "../../../lib/format";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const SECONDARY = cssVar("--color-secondary", "#06b6d4");
//const PAGE_SIZE = Number((import.meta as any)?.env?.VITE_PAGE_SIZE || 10);
//const IconEdit = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" stroke="currentColor" strokeWidth="1.5"/><path d="M14.06 4.94l3.75 3.75" stroke="currentColor" strokeWidth="1.5"/></svg>);
//const IconTrash = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 7h12M9 7V5h6v2m-8 0l1 12h8l1-12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>);
const IconPlus = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>);
const IconSearch = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" stroke="currentColor" strokeWidth="1.5"/></svg>);
const IconChevronLeft = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>);
const IconChevronRight = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>);

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

type PaginatedLoanList = {
  count: number;
  next: string | null;
  previous: string | null;
  results: LoanDTO[];
};

const ListLoans: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const { t } = useI18n("common");

  const page = Number(params.get("page") || 1);
  const search = params.get("search") || "";

  const loansQ = useQuery<PaginatedLoanList, Error, PaginatedLoanList>({
    queryKey: ["loans", { page, search }],
    queryFn: () => listLoans({ page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteLoan(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["loans"] });
      const current = qc.getQueryData<PaginatedLoanList>(["loans", { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set("page", String(page - 1));
        setParams(next, { replace: true });
      }
    }
  });

  const rows: LoanDTO[] = loansQ.data?.results ?? [];

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term); else next.delete("search");
    next.set("page", "1");
    setParams(next, { replace: true });
  }

  const go = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-semibold">{t("loans_title")}</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <div className="flex items-center gap-1 border rounded px-2">
              <IconSearch />
              <input name="q" defaultValue={search} placeholder={t("search_placeholder")} className={`py-2 text-sm bg-transparent outline-none ${toneInput}`} />
            </div>
            <button className="px-3 py-2 rounded text-sm text-white" style={{ background: PRIMARY }}>
              {t("search")}
            </button>
          </form>
          <HasPermission perm="loans.add_loan">
            <Link to="/loans/new" className="px-3 py-2 rounded text-sm text-white flex items-center gap-1" style={{ background: PRIMARY }}>
              <IconPlus /> {t("new_loan")}
            </Link>
          </HasPermission>
        </div>
      </div>

      <div className="h-px w-full" style={{ background: SECONDARY }} />

      {loansQ.isLoading ? <div>{t("loading")}</div> : (
        <Table<LoanDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? t("empty_loans_search") : t("empty_loans")}
              action={
                <HasPermission perm="loans.add_loan">
                  <Link to="/loans/new" className="px-3 py-2 rounded text-sm text-white" style={{ background: PRIMARY }}>
                    {t("new_loan")}
                  </Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: "code", header: t("code") ?? "Code" },
            { key: "status", header: t("status") || "Status" },
            { key: "product", header: t("product") },
            { key: "client", header: t("client") },
            { key: "group", header: t("group") },
            { key: "principal", header: t("principal"), render: (r) => fmt.money(r.principal) },
            { key: "term", header: t("term") },
            { key: "start_date", header: t("start") },
            { key: "total_due", header: t("total_due"), render: (r) => fmt.money(r.total_due ?? "0") },
            {
              key: "actions",
              header: t("actions"),
              render: (r) => (
                <div className="flex gap-3 text-sm">
                  <HasPermission perm="loans.view_loan">
                    <Link to={`/loans/${r.id}`} className="underline">{t("view")}</Link>
                  </HasPermission>
                  <HasPermission perm="loans.change_loan">
                    <Link to={`/loans/${r.id}/edit`} className="underline">{t("edit")}</Link>
                  </HasPermission>
                  <HasPermission perm="loans.delete_loan">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => { if (confirm(t("delete_loan_confirm"))) remove.mutate(r.id); }}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? t("deleting") : t("delete")}
                    </button>
                  </HasPermission>
                </div>
              )
            }
          ]}
        />
      )}

      {!!loansQ.data && (loansQ.data.next || loansQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button className="px-3 py-2 rounded text-sm border flex items-center gap-1 disabled:opacity-50"
                  disabled={!loansQ.data.previous || page <= 1} onClick={() => go(page - 1)}>
            <IconChevronLeft /> {t("prev")}
          </button>
          <span className="text-sm">{t("page")} {page}</span>
          <button className="px-3 py-2 rounded text-sm border flex items-center gap-1 disabled:opacity-50"
                  disabled={!loansQ.data.next} onClick={() => go(page + 1)}>
            <IconChevronRight /> {t("next")}
          </button>
        </div>
      )}
    </div>
  );
};
export default ListLoans;
