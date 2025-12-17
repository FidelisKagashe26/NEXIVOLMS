import React, { useCallback, useEffect, useMemo, useState } from "react";
import { listTenants, deleteTenant } from "../api";
import type { Tenant } from "../types";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../../../components/common/Pagination";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function extractErrorMessage(err: unknown, fallback = "Failed to load"): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: unknown } }).response;
    const data = resp?.data as { detail?: string; non_field_errors?: string[] } | undefined;
    if (data?.detail) return data.detail;
    if (data?.non_field_errors?.length) return data.non_field_errors.join(", ");
  }
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return fallback;
}

export default function ListTenants() {
  const nav = useNavigate();
  const { t } = useI18n("tenants");

  const primary = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const [rows, setRows] = useState<Tenant[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const inputCls =
    "border rounded px-3 py-2 text-sm " +
    "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-0 " +
    "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500";

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await listTenants({ page, limit, search });
      setRows(res.results);
      setCount(res.count);
    } catch (e: unknown) {
      setErr(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => { void load(); }, [load]);

  const onDelete = async (id: string) => {
    if (!confirm(t("confirm_delete_tenant"))) return;
    await deleteTenant(id);
    void load();
  };

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    void load();
  };

  if (loading) return <div>{t("loading")}</div>;
  if (err) return <div className="text-red-600 text-sm">{err}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-semibold">{t("tenants_title")}</h1>
        <div className="flex items-center gap-2">
          <form onSubmit={onSearch} className="flex items-center gap-2">
            <input
              className={inputCls}
              placeholder={t("search_placeholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              className="px-3 py-2 rounded text-white"
              style={{ background: primary }}
              type="submit"
            >
              {t("search")}
            </button>
          </form>
          <button
            className="px-3 py-2 rounded text-white"
            style={{ background: primary }}
            onClick={() => nav("new")}
          >
            {t("new_tenant")}
          </button>
        </div>
      </div>

      <div className="border rounded-xl overflow-hidden bg-white dark:bg-[#0b0e13] dark:border-gray-700">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 dark:bg-[#0f1115]">
            <tr className="text-left">
              <th className="px-3 py-2 w-14">#</th>
              <th className="px-3 py-2">{t("name")}</th>
              <th className="px-3 py-2">{t("code")}</th>
              <th className="px-3 py-2">{t("sender_id")}</th>
              <th className="px-3 py-2 w-44">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.id} className="border-t dark:border-gray-700">
                <td className="px-3 py-2">{(page - 1) * limit + idx + 1}</td>
                <td className="px-3 py-2">{r.name}</td>
                <td className="px-3 py-2">{r.code}</td>
                <td className="px-3 py-2">{r.sender_id || <span className="text-gray-400">—</span>}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <Link
                      to={r.id}
                      className="px-2 py-1 rounded text-white"
                      style={{ background: primary }}
                    >
                      {t("edit")}
                    </Link>
                    <button
                      onClick={() => onDelete(r.id)}
                      className="px-2 py-1 rounded text-white"
                      style={{ background: "#b91c1c" }}
                    >
                      {t("delete")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td className="px-3 py-6 text-center text-gray-500" colSpan={5}>
                  {t("no_tenants")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} limit={limit} total={count} onPage={setPage} />
    </div>
  );
}
