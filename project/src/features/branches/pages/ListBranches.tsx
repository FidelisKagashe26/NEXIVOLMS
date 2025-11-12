import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { listBranches, deleteBranch } from "../api";
import type { Branch, PaginatedBranchList } from "../types";
import { Table } from "../../../components/ui/Table";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Button } from "../../../components/ui/Button";
import HasPermission from "../../../components/guard/HasPermission";

// Add: tenants.add_branch
// Change: tenants.change_branch
// Delete: tenants.delete_branch
// View: tenants.view_branch

const ListBranches: React.FC = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();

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

  const onSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term); else next.delete("search");
    next.set("page", "1");
    setParams(next, { replace: true });
  };

  const gotoPage = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold">Branches</h1>
          <HasPermission perm="tenants.add_branch">
            <Link to="/branches/new" className="text-sm underline text-blue-600">Add new branch</Link>
          </HasPermission>
        </div>

        <div className="flex items-center gap-2">
          <form onSubmit={onSearchSubmit} className="flex gap-2">
            <input
              name="q"
              defaultValue={search}
              placeholder="Search branches…"
              className="border rounded px-3 py-2"
            />
            <Button type="submit">Search</Button>
          </form>

          <HasPermission perm="tenants.add_branch">
            <Link to="/branches/new"><Button>New Branch</Button></Link>
          </HasPermission>
        </div>
      </div>

      {/* Table */}
      {branchesQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<Branch>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? "No branches match your search" : "No branches"}
              action={
                <HasPermission perm="tenants.add_branch">
                  <Link to="/branches/new"><Button>Create branch</Button></Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: "code", header: "Code" },
            { key: "name", header: "Name" },
            {
              key: "actions",
              header: "Actions",
              render: (r) => (
                <div className="flex gap-3 text-sm">
                  <HasPermission perm="tenants.view_branch">
                    <Link to={`/branches/${r.id}`} className="underline">View</Link>
                  </HasPermission>
                  <HasPermission perm="tenants.change_branch">
                    <Link to={`/branches/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="tenants.delete_branch">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => { if (confirm("Delete this branch?")) removeMut.mutate(r.id); }}
                      disabled={removeMut.isPending}
                    >
                      {removeMut.isPending ? "Deleting…" : "Delete"}
                    </button>
                  </HasPermission>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* Pagination */}
      {!!branchesQ.data && (branchesQ.data.next || branchesQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!branchesQ.data.previous || page <= 1}
            onClick={() => gotoPage(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!branchesQ.data.next}
            onClick={() => gotoPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
export default ListBranches;
