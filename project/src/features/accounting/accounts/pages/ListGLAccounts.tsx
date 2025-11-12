// src/features/accounting/accounts/pages/ListGLAccounts.tsx
import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { listGLAccounts, deleteGLAccount } from "../api";
import type { GLAccountDTO, GLAccountPage } from "../types";
import { Table } from "../../../../components/ui/Table";
import { EmptyState } from "../../../../components/ui/EmptyState";
import { Button } from "../../../../components/ui/Button";
import HasPermission from "../../../../components/guard/HasPermission";

const ListGLAccounts: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const search = params.get("search") || "";

  const accountsQ = useQuery<GLAccountPage>({
    queryKey: ["glAccounts", { page, search }],
    queryFn: () => listGLAccounts({ page, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });
  const rows: GLAccountDTO[] = accountsQ.data?.results ?? [];

  const remove = useMutation({
    mutationFn: (id: string) => deleteGLAccount(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["glAccounts"] });
      const current = qc.getQueryData<GLAccountPage>(["glAccounts", { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set("page", String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term);
    else next.delete("search");
    next.set("page", "1");
    setParams(next, { replace: true });
  };

  const go = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">GL Accounts</h1>
        <div className="flex items-center gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="accounting.add_glaccount">
            <Link to="/accounting/gl-accounts/new">
              <Button>New GL Account</Button>
            </Link>
          </HasPermission>
        </div>
      </div>

      {accountsQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<GLAccountDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? "No accounts match your search" : "No GL Accounts"}
              action={
                <HasPermission perm="accounting.add_glaccount">
                  <Link to="/accounting/gl-accounts/new">
                    <Button>Create GL Account</Button>
                  </Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: "code", header: "Code" },
            { key: "name", header: "Name" },
            { key: "type", header: "Type" },
            { key: "is_contra", header: "Contra", render: (r) => (r.is_contra ? "Yes" : "No") },
            { key: "parent_code", header: "Parent" },
            {
              key: "actions",
              header: "Actions",
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <HasPermission perm="accounting.change_glaccount">
                    <Link to={`/accounting/gl-accounts/${r.id}/edit`} className="underline">
                      Edit
                    </Link>
                  </HasPermission>
                  <HasPermission perm="accounting.delete_glaccount">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => remove.mutate(r.id)}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? "Deleting…" : "Delete"}
                    </button>
                  </HasPermission>
                </div>
              ),
            },
          ]}
        />
      )}

      {!!accountsQ.data && (accountsQ.data.next || accountsQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" disabled={!accountsQ.data.previous || page <= 1} onClick={() => go(page - 1)}>
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button variant="secondary" disabled={!accountsQ.data.next} onClick={() => go(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
export default ListGLAccounts;
