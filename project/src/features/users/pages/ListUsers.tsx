// src/features/users/pages/ListUsers.tsx
import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { listUsers, deleteUser, User, Page as UsersPage } from "@/api/users";

type UsersQKey = readonly ["users", { page: number; search: string }];

export default function ListUsersPage() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || "1");
  const searchQ = params.get("search") || "";
  const qc = useQueryClient();

  // lightweight toast
  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = React.useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 3000);
  }, []);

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
          return {
            ...old,
            count: Math.max(0, old.count - 1),
            results: old.results.filter((u) => u.id !== deletedId),
          };
        });
      }
      showToast("success", "User deleted");
    },
    onError: () => {
      showToast("error", "Failed to delete user");
    },
  });

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term);
    else next.delete("search");
    next.delete("page");
    setParams(next, { replace: true });
  }

  function goto(p: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  }

  return (
    <div className="space-y-4 relative">
      {/* toast */}
      {toast && (
        <div
          className={`fixed right-4 top-4 z-50 rounded px-4 py-2 shadow text-sm ${
            toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
          }`}
          role="status"
        >
          {toast.message}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users</h1>
        <div className="flex items-center gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              name="q"
              defaultValue={searchQ}
              placeholder="Search email/name"
              className="border rounded px-3 py-2"
            />
            <button className="px-3 py-2 rounded bg-gray-900 text-white" disabled={usersQ.isFetching}>
              {usersQ.isFetching ? "Searching…" : "Search"}
            </button>
          </form>
          <Link to="/admin/users/new" className="px-3 py-2 rounded bg-slate-900 text-white">
            New User
          </Link>
        </div>
      </div>

      {usersQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <div className="overflow-auto border rounded">
          <table className="min-w-[720px] w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Tenant</th>
                <th className="px-3 py-2">Active</th>
                <th className="px-3 py-2 w-56">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u: User) => (
                <tr key={u.id} className="border-t">
                  <td className="px-3 py-2">{u.email}</td>
                  <td className="px-3 py-2">
                    {u.first_name} {u.last_name}
                  </td>
                  <td className="px-3 py-2">{u.tenant ?? "—"}</td>
                  <td className="px-3 py-2">{u.is_active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2 space-x-3">
                    <Link className="underline" to={`/admin/users/${u.id}`}>
                      Edit
                    </Link>
                    <Link className="underline" to={`/admin/users/${u.id}/view`}>
                      View
                    </Link>
                    <button
                      className="underline text-red-700"
                      onClick={() => delMut.mutate(u.id)}
                      type="button"
                      disabled={delMut.isPending}
                    >
                      {delMut.isPending ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-gray-500">
                    No users
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          className="px-3 py-1 border rounded disabled:opacity-50"
          onClick={() => goto(Math.max(1, page - 1))}
          disabled={page <= 1 || usersQ.isFetching}
        >
          Prev
        </button>
        <div className="text-sm">
          Page {page} / {totalPages}
        </div>
        <button
          className="px-3 py-1 border rounded disabled:opacity-50"
          onClick={() => goto(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages || usersQ.isFetching}
        >
          Next
        </button>
      </div>
    </div>
  );
}
