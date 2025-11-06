// src/features/roles/pages/ListRoles.tsx
import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getRolesCatalog, deleteRole, type RolesCatalog } from "@/features/roles/api";
import type { Role } from "@/features/roles/types";
import { useAuth } from "@/features/auth/hooks";

export default function ListRolesPage() {
  const { user: me } = useAuth();
  const [params, setParams] = useSearchParams();
  const searchQ = params.get("search") || "";

  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 2500);
  };

  const catalogQ = useQuery<RolesCatalog>({
    queryKey: ["roles", "catalog"],
    queryFn: () => getRolesCatalog(),
    staleTime: 10_000,
  });

  const delMut = useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: async () => {
      await catalogQ.refetch();
      showToast("success", "Role deleted");
    },
    onError: () => showToast("error", "Failed to delete role"),
  });

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "");
    const next = new URLSearchParams(params);
    if (term) next.set("search", term);
    else next.delete("search");
    setParams(next, { replace: true });
  }

  const filterBy = (rows: Role[]) =>
    rows.filter((r) => r.name.toLowerCase().includes(searchQ.toLowerCase()));

  const tenantRoles = filterBy(catalogQ.data?.tenant ?? []);
  const globalTemplates = filterBy(catalogQ.data?.global ?? []);

  return (
    <div className="space-y-6 relative">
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
        <h1 className="text-xl font-semibold">Roles</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              name="q"
              defaultValue={searchQ}
              placeholder="Search roles…"
              className="border rounded px-3 py-2"
            />
            <button className="px-3 py-2 rounded bg-gray-900 text-white">Search</button>
          </form>
          <Link to="/admin/roles/new" className="px-3 py-2 rounded bg-black text-white">
            New Role
          </Link>
        </div>
      </div>

      {catalogQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <>
          {/* Tenant Roles */}
          <section className="space-y-2">
            <h2 className="font-semibold">Your Tenant Roles</h2>
            <div className="overflow-auto border rounded">
              <table className="min-w-[680px] w-full text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Scope</th>
                    <th className="px-3 py-2"># Perms</th>
                    <th className="px-3 py-2 w-44">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tenantRoles.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2">Tenant</td>
                      <td className="px-3 py-2">{r.dj_permissions?.length ?? 0}</td>
                      <td className="px-3 py-2 space-x-3">
                        <Link className="underline" to={`/admin/roles/${r.id}`}>Edit</Link>
                        <button
                          className="underline text-red-700 disabled:opacity-50"
                          onClick={() => delMut.mutate(r.id)}
                          disabled={delMut.isPending}
                        >
                          {delMut.isPending ? "Deleting…" : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!tenantRoles.length && (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-gray-500">
                        No tenant roles
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Global Templates */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Global Templates</h2>
              <p className="text-xs text-gray-500">
                Zinapatikana kwa wote; uhariri ni kwa superusers tu. Tengeneza role ya tenant ukihitaji nakala.
              </p>
            </div>
            <div className="overflow-auto border rounded">
              <table className="min-w-[680px] w-full text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Scope</th>
                    <th className="px-3 py-2"># Perms</th>
                    <th className="px-3 py-2 w-28">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {globalTemplates.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2">Global</td>
                      <td className="px-3 py-2">{r.dj_permissions?.length ?? 0}</td>
                      <td className="px-3 py-2">
                        <Link className="underline" to={`/admin/roles/${r.id}`}>
                          {me?.is_superuser ? "Edit" : "View"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {!globalTemplates.length && (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-gray-500">
                        No global templates
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
