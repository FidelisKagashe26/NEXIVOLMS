import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getRolesCatalog, deleteRole, type RolesCatalog } from "@/features/roles/api";
import type { Role } from "@/features/roles/types";
import { useAuth } from "@/features/auth/hooks";
import { useI18n } from "@/i18n/useI18n";

/* primary color */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

/* icons */
const IconEdit = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" stroke="currentColor" strokeWidth="1.5"/><path d="M14.06 4.94l3.75 3.75" stroke="currentColor" strokeWidth="1.5"/></svg>);
const IconTrash = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 7h12M9 7V5h6v2m-8 0l1 12h8l1-12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>);
const IconPlus = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>);
const IconSearch = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" stroke="currentColor" strokeWidth="1.5"/></svg>);

export default function ListRolesPage() {
  const { user: me } = useAuth();
  const { t } = useI18n("common");
  const [params, setParams] = useSearchParams();
  const qParam = params.get("search") || "";

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => { setToast({ type, message }); window.setTimeout(() => setToast(null), 2200); };

  const catalogQ = useQuery<RolesCatalog>({ queryKey: ["roles", "catalog"], queryFn: () => getRolesCatalog(), staleTime: 10_000 });

  const delMut = useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: async () => { await catalogQ.refetch(); showToast("success", t("toast_role_deleted")); },
    onError: () => showToast("error", t("failed_to_delete")),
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

  const filterBy = (rows: Role[]) => rows.filter((r) => r.name.toLowerCase().includes(qParam.toLowerCase()));
  const tenantRoles = filterBy(catalogQ.data?.tenant ?? []);
  const globalTemplates = filterBy(catalogQ.data?.global ?? []);

  return (
    <div className="space-y-6 relative">
      {toast && (
        <div className={`fixed right-4 top-4 z-50 rounded px-4 py-2 shadow text-sm ${toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`} role="status">
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-semibold">{t("roles_title")}</h1>

        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <div className="flex items-center gap-1 border rounded px-2">
              <IconSearch />
              <input
                name="q"
                defaultValue={qParam}
                placeholder={t("search_roles_placeholder")}
                className="py-2 text-sm bg-transparent outline-none"
              />
            </div>
            <button className="px-3 py-2 rounded text-sm text-white" style={{ background: PRIMARY, borderColor: PRIMARY }}>
              {t("search")}
            </button>
          </form>

          <Link to="/admin/roles/new" className="px-3 py-2 rounded text-sm text-white flex items-center gap-1" style={{ background: PRIMARY }}>
            <IconPlus /> {t("new_role")}
          </Link>
        </div>
      </div>

      {catalogQ.isLoading ? (
        <div className="text-sm text-gray-500">{t("loading")}</div>
      ) : (
        <>
          {/* Tenant Roles */}
          <section className="space-y-2">
            <h2 className="font-semibold">{t("your_tenant_roles")}</h2>
            <div className="overflow-auto border rounded">
              <table className="min-w-[760px] w-full text-sm">
                <thead className="bg-gray-50 dark:bg-[#0f1115] text-left">
                  <tr>
                    <th className="px-3 py-2 w-10">#</th>
                    <th className="px-3 py-2">{t("name")}</th>
                    <th className="px-3 py-2">{t("scope")}</th>
                    <th className="px-3 py-2">{t("num_perms")}</th>
                    <th className="px-3 py-2 w-52">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {tenantRoles.map((r, idx) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2">{idx + 1}</td>
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2"><span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${PRIMARY}20`, color: PRIMARY }}>{t("tenant_scope")}</span></td>
                      <td className="px-3 py-2">{r.dj_permissions?.length ?? 0}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Link to={`/admin/roles/${r.id}`} className="px-2 py-1 border rounded flex items-center gap-1" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                            <IconEdit /> {t("edit")}
                          </Link>
                          <button
                            className="px-2 py-1 rounded text-white flex items-center gap-1 disabled:opacity-50"
                            style={{ background: "#dc2626" }}
                            onClick={() => { if (confirm(t("confirm_delete_role"))) delMut.mutate(r.id); }}
                            disabled={delMut.isPending}
                          >
                            <IconTrash /> {delMut.isPending ? t("deleting") : t("delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!tenantRoles.length && (
                    <tr><td colSpan={5} className="px-3 py-6 text-center text-gray-500">{t("empty_tenant_roles")}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Global Templates */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t("global_templates")}</h2>
              <p className="text-xs text-gray-500">{t("global_templates_hint")}</p>
            </div>
            <div className="overflow-auto border rounded">
              <table className="min-w-[760px] w-full text-sm">
                <thead className="bg-gray-50 dark:bg-[#0f1115] text-left">
                  <tr>
                    <th className="px-3 py-2 w-10">#</th>
                    <th className="px-3 py-2">{t("name")}</th>
                    <th className="px-3 py-2">{t("scope")}</th>
                    <th className="px-3 py-2">{t("num_perms")}</th>
                    <th className="px-3 py-2 w-52">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {globalTemplates.map((r, idx) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2">{idx + 1}</td>
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2"><span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${PRIMARY}20`, color: PRIMARY }}>{t("global_scope")}</span></td>
                      <td className="px-3 py-2">{r.dj_permissions?.length ?? 0}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Link to={`/admin/roles/${r.id}`} className="px-2 py-1 border rounded flex items-center gap-1" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                            <IconEdit /> {me?.is_superuser ? t("edit") : t("view")}
                          </Link>
                          {/* Delete allowed for global as requested; backend will enforce perms */}
                          <button
                            className="px-2 py-1 rounded text-white flex items-center gap-1 disabled:opacity-50"
                            style={{ background: "#dc2626" }}
                            onClick={() => { if (confirm(t("confirm_delete_role"))) delMut.mutate(r.id); }}
                            disabled={delMut.isPending}
                          >
                            <IconTrash /> {delMut.isPending ? t("deleting") : t("delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!globalTemplates.length && (
                    <tr><td colSpan={5} className="px-3 py-6 text-center text-gray-500">{t("empty_global_templates")}</td></tr>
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
