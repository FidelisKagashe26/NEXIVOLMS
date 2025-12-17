import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { listBranches, deleteBranch } from "../api";
import type { Branch, PaginatedBranchList } from "../types";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "@/i18n/useI18n";

/* CSS var helpers */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const SECONDARY = cssVar("--color-secondary", "#06b6d4");
const PAGE_SIZE = Number((import.meta as unknown as { env: { VITE_PAGE_SIZE?: string } })?.env?.VITE_PAGE_SIZE || 10);

/* Inline icons — sawa na Roles page */
const IconEdit = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M14.06 4.94l3.75 3.75" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);
const IconTrash = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M6 7h12M9 7V5h6v2m-8 0l1 12h8l1-12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);
const IconChevronLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const IconChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

const ListBranches: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const { t } = useI18n("common");

  const page = Number(params.get("page") || 1);
  const search = params.get("search") || "";

  const branchesQ = useQuery<PaginatedBranchList, Error, PaginatedBranchList>({
    queryKey: ["branches", { page, search }],
    queryFn: () => listBranches({ page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => deleteBranch(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["branches"] });
      const current = qc.getQueryData<PaginatedBranchList>(["branches", { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set("page", String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: Branch[] = branchesQ.data?.results ?? [];

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term); else next.delete("search");
    next.set("page", "1");
    setParams(next, { replace: true });
  }

  const goto = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-semibold">{t("branches_title") || "Branches"}</h1>

        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <div className="flex items-center gap-1 border rounded px-2">
              <IconSearch />
              <input
                name="q"
                defaultValue={search}
                placeholder={t("search_placeholder") || "Search…"}
                className={`py-2 text-sm bg-transparent outline-none ${toneInput}`}
              />
            </div>
            <button className="px-3 py-2 rounded text-sm text-white" style={{ background: PRIMARY }}>
              {t("search") || "Search"}
            </button>
          </form>

          <Link
            to="/branches/new"
            className="px-3 py-2 rounded text-sm text-white flex items-center gap-1"
            style={{ background: PRIMARY }}
          >
            <IconPlus /> {t("new_branch") || "New Branch"}
          </Link>
        </div>
      </div>

      {/* mstari mwembamba wa secondary */}
      <div className="h-px w-full" style={{ background: SECONDARY }} />

      {/* Table */}
      {branchesQ.isLoading ? (
        <div>{t("loading") || "Loading…"}</div>
      ) : (
        <div className="overflow-auto border rounded">
          <table className="min-w-[720px] w-full text-sm">
            <thead className="bg-gray-50 dark:bg-[#0f1115] text-left">
              <tr>
                <th className="px-3 py-2 w-10">#</th>
                <th className="px-3 py-2">{t("branch_code") || "Code"}</th>
                <th className="px-3 py-2">{t("branch_name") || "Name"}</th>
                <th className="px-3 py-2 w-56">{t("actions") || "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                  <td className="px-3 py-2">{r.code}</td>
                  <td className="px-3 py-2">{r.name}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/branches/${r.id}`}
                        className="px-2 py-1 border rounded text-sm flex items-center gap-1"
                        style={{ borderColor: PRIMARY, color: PRIMARY }}
                      >
                        <IconEdit /> {t("view") || "View"}
                      </Link>
                      <Link
                        to={`/branches/${r.id}/edit`}
                        className="px-2 py-1 border rounded text-sm flex items-center gap-1"
                        style={{ borderColor: PRIMARY, color: PRIMARY }}
                      >
                        <IconEdit /> {t("edit") || "Edit"}
                      </Link>
                      <button
                        className="px-2 py-1 rounded text-sm text-white flex items-center gap-1 disabled:opacity-50"
                        style={{ background: "#dc2626" }}
                        onClick={() => {
                          if (confirm(t("delete_branch_confirm") || "Delete this branch?")) {
                            removeMut.mutate(r.id);
                          }
                        }}
                        disabled={removeMut.isPending}
                      >
                        <IconTrash /> {removeMut.isPending ? (t("deleting") || "Deleting…") : (t("delete") || "Delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-gray-500">
                    {search ? (t("empty_branches_search") || "No branches match your search") : (t("empty_branches") || "No branches")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!!branchesQ.data && (branchesQ.data.next || branchesQ.data.previous) && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goto(page - 1)}
            disabled={!branchesQ.data.previous || page <= 1}
            leftIcon={<IconChevronLeft />}
          >
            {t("prev") || "Prev"}
          </Button>
          <span className="text-sm">{(t("page") || "Page")} {page}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goto(page + 1)}
            disabled={!branchesQ.data.next}
            leftIcon={<IconChevronRight />}
          >
            {t("next") || "Next"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListBranches;
