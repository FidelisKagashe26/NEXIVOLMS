import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { listGroupMemberships, deleteGroupMembership } from "../api";
import type { GroupMembershipDTO } from "../types";
import HasPermission from "../../../components/guard/HasPermission";
import { useI18n } from "@/i18n/useI18n";

/* theme helpers + icons (kama Roles/Branches) */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const SECONDARY = cssVar("--color-secondary", "#06b6d4");
const PAGE_SIZE = Number((import.meta as unknown as { env: { VITE_PAGE_SIZE?: string } })?.env?.VITE_PAGE_SIZE || 10);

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

const ListGroupMemberships: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const qc = useQueryClient();
  const { t } = useI18n("common");

  const page = Number(params.get("page") || 1);
  const search = params.get("search") || "";
  const role = (params.get("role") as ("member" | "chair" | "secretary" | "treasurer") | null) || undefined;
  const clientId = params.get("client__id") || undefined;
  const groupId = params.get("group__id") || undefined;

  const gmQ = useQuery({
    queryKey: ["groupMemberships", { page, search, role, clientId, groupId }],
    queryFn: () => listGroupMemberships({ page, search, role, client__id: clientId, group__id: groupId }),
    placeholderData: keepPreviousData,
    staleTime: 10_000
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => deleteGroupMembership(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["groupMemberships"] });
      const current = qc.getQueryData<{ results: GroupMembershipDTO[] }>([
        "groupMemberships",
        { page, search, role, clientId, groupId }
      ]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set("page", String(page - 1));
        setParams(next, { replace: true });
      }
    }
  });

  const rows: GroupMembershipDTO[] = gmQ.data?.results ?? [];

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
        <h1 className="text-xl font-semibold">{t("memberships_title")}</h1>

        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <div className="flex items-center gap-1 border rounded px-2">
              <IconSearch />
              <input
                name="q"
                defaultValue={search}
                placeholder={t("search_placeholder")}
                className={`py-2 text-sm bg-transparent outline-none ${toneInput}`}
              />
            </div>
            <button className="px-3 py-2 rounded text-sm text-white" style={{ background: PRIMARY }}>
              {t("search")}
            </button>
          </form>

          <HasPermission perm="groupsapp.add_groupmembership">
            <Link
              to="/group-memberships/new"
              className="px-3 py-2 rounded text-sm text-white flex items-center gap-1"
              style={{ background: PRIMARY }}
            >
              <IconPlus /> {t("new_membership")}
            </Link>
          </HasPermission>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px w-full" style={{ background: SECONDARY }} />

      {/* Table */}
      {gmQ.isLoading ? (
        <div>{t("loading")}</div>
      ) : (
        <div className="overflow-auto border rounded">
          <table className="min-w-[720px] w-full text-sm">
            <thead className="bg-gray-50 dark:bg-[#0f1115] text-left">
              <tr>
                <th className="px-3 py-2 w-10">#</th>
                <th className="px-3 py-2">{t("group_id")}</th>
                <th className="px-3 py-2">{t("client_id")}</th>
                <th className="px-3 py-2">{t("role")}</th>
                <th className="px-3 py-2 w-56">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                  <td className="px-3 py-2">{r.group}</td>
                  <td className="px-3 py-2">{r.client}</td>
                  <td className="px-3 py-2">{t(`role_${r.role}`)}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <HasPermission perm="groupsapp.change_groupmembership">
                        <Link
                          to={`/group-memberships/${r.id}/edit`}
                          className="px-2 py-1 border rounded text-sm flex items-center gap-1"
                          style={{ borderColor: PRIMARY, color: PRIMARY }}
                        >
                          <IconEdit /> {t("edit")}
                        </Link>
                      </HasPermission>
                      <HasPermission perm="groupsapp.delete_groupmembership">
                        <button
                          className="px-2 py-1 rounded text-sm text-white flex items-center gap-1 disabled:opacity-50"
                          style={{ background: "#dc2626" }}
                          onClick={() => {
                            if (confirm(t("delete_membership_confirm"))) {
                              removeMut.mutate(r.id);
                            }
                          }}
                          disabled={removeMut.isPending}
                        >
                          <IconTrash /> {removeMut.isPending ? t("deleting") : t("delete")}
                        </button>
                      </HasPermission>
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-gray-500">
                    {search ? t("empty_memberships_search") : t("empty_memberships")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!!gmQ.data && (gmQ.data.next || gmQ.data.previous) && (
        <div className="flex items-center justify-center gap-2">
          <button
            className="px-3 py-2 rounded text-sm border flex items-center gap-1 disabled:opacity-50"
            onClick={() => goto(page - 1)}
            disabled={!gmQ.data.previous || page <= 1}
          >
            <IconChevronLeft /> {t("prev")}
          </button>
          <span className="text-sm">{t("page")} {page}</span>
          <button
            className="px-3 py-2 rounded text-sm border flex items-center gap-1 disabled:opacity-50"
            onClick={() => goto(page + 1)}
            disabled={!gmQ.data.next}
          >
            <IconChevronRight /> {t("next")}
          </button>
        </div>
      )}
    </div>
  );
};

export default ListGroupMemberships;
