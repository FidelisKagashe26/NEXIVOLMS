import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { listUsers, deleteUser, User, Page as UsersPage } from "@/api/users";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const IconEdit = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" stroke="currentColor" strokeWidth="1.5"/><path d="M14.06 4.94l3.75 3.75" stroke="currentColor" strokeWidth="1.5"/></svg>);
const IconEye = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/></svg>);
const IconTrash = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 7h12M9 7V5h6v2m-8 0l1 12h8l1-12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>);
const IconSearch = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" stroke="currentColor" strokeWidth="1.5"/></svg>);

type UsersQKey = readonly ["users", { page: number; search: string }];

export default function ListUsersPage() {
  const { t } = useI18n("common");
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || "1");
  const searchQ = params.get("search") || "";
  const qc = useQueryClient();

  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = React.useCallback((type: "success" | "error", message: string) => { setToast({ type, message }); window.setTimeout(() => setToast(null), 3000); }, []);

  const queryKey: UsersQKey = ["users", { page, search: searchQ }] as const;

  const usersQ = useQuery({
    queryKey,
    queryFn: () => listUsers({ page, search: searchQ }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const data = usersQ.data as UsersPage<User> | undefined;
  const rows: User[] = data?.results ?? [];
  const count = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(count / 10));

  const delMut = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: (_void, deletedId) => {
      if (rows.length === 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set("page", String(page - 1));
        setParams(next, { replace: true });
      } else {
        qc.setQueryData<UsersPage<User>>(queryKey, (old) => {
          if (!old) return old as unknown as UsersPage<User>;
          return { ...old, count: Math.max(0, old.count - 1), results: old.results.filter((u) => u.id !== deletedId) };
        });
      }
      showToast("success", t("toast_user_deleted") || "User deleted");
    },
    onError: () => { showToast("error", t("failed_to_delete") || "Failed to delete user"); },
  });

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term); else next.delete("search");
    next.delete("page");
    setParams(next, { replace: true });
  }

  function goto(p: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  }

  const idxBase = (page - 1) * 10;

  const displayTenant = (u: User) => {
    // show name label if backend provides; otherwise hide ID
    // @ts-expect-error: optional fields
    return u.tenant_name || u.tenant_label || "—";
  };

  return (
    <div className="space-y-4 relative">
      {toast && (
        <div className={`fixed right-4 top-4 z-50 rounded px-4 py-2 shadow text-sm ${toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`} role="status">
          {toast.message}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("users_title") || "Users"}</h1>
        <div className="flex items-center gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <div className="flex items-center gap-1 border rounded px-2">
              <IconSearch />
              <input name="q" defaultValue={searchQ} placeholder={t("search_users_placeholder") || "Search email/name"} className="py-2 text-sm bg-transparent outline-none" />
            </div>
            <button className="px-3 py-2 rounded text-white" style={{ background: PRIMARY }} disabled={usersQ.isFetching}>
              {usersQ.isFetching ? (t("searching") || "Searching…") : (t("search") || "Search")}
            </button>
          </form>
          <Link to="/admin/users/new" className="px-3 py-2 rounded text-white" style={{ background: PRIMARY }}>
            {t("new_user") || "New User"}
          </Link>
        </div>
      </div>

      {usersQ.isLoading ? (
        <div>{t("loading")}</div>
      ) : (
        <div className="overflow-auto border rounded">
          <table className="min-w-[780px] w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-3 py-2 w-10">#</th>
                <th className="px-3 py-2">{t("email") || "Email"}</th>
                <th className="px-3 py-2">{t("name")}</th>
                <th className="px-3 py-2">{t("tenant")}</th>
                <th className="px-3 py-2">{t("active") || "Active"}</th>
                <th className="px-3 py-2 w-60">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u: User, i) => (
                <tr key={u.id} className="border-t">
                  <td className="px-3 py-2">{idxBase + i + 1}</td>
                  <td className="px-3 py-2">{u.email}</td>
                  <td className="px-3 py-2">{`${u.first_name ?? ""} ${u.last_name ?? ""}`.trim() || "—"}</td>
                  <td className="px-3 py-2">{displayTenant(u)}</td>
                  <td className="px-3 py-2">{u.is_active ? (t("yes") || "Yes") : (t("no") || "No")}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Link to={`/admin/users/${u.id}`} className="px-2 py-1 border rounded flex items-center gap-1" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                        <IconEdit /> {t("edit")}
                      </Link>
                      <Link to={`/admin/users/${u.id}/view`} className="px-2 py-1 border rounded flex items-center gap-1" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                        <IconEye /> {t("view")}
                      </Link>
                      <button
                        className="px-2 py-1 rounded text-white flex items-center gap-1 disabled:opacity-50"
                        style={{ background: "#dc2626" }}
                        onClick={() => delMut.mutate(u.id)}
                        type="button"
                        disabled={delMut.isPending}
                      >
                        <IconTrash /> {delMut.isPending ? (t("deleting") || "Deleting…") : (t("delete") || "Delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">{t("no_users") || "No users"}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button className="px-3 py-1 border rounded disabled:opacity-50" onClick={() => goto(Math.max(1, page - 1))} disabled={page <= 1 || usersQ.isFetching}>{t("prev") || "Prev"}</button>
        <div className="text-sm">{t("page_of",) || "Page"} {page} / {totalPages}</div>
        <button className="px-3 py-1 border rounded disabled:opacity-50" onClick={() => goto(Math.min(totalPages, page + 1))} disabled={page >= totalPages || usersQ.isFetching}>{t("next") || "Next"}</button>
      </div>
    </div>
  );
}
