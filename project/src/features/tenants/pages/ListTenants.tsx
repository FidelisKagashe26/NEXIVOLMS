import React, { useCallback, useEffect, useState } from "react";
import { listTenants, deleteTenant } from "../api";
import type { Tenant } from "../types";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../../../components/common/Pagination";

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
  const [rows, setRows] = useState<Tenant[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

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

  useEffect(() => {
    void load();
  }, [load]);

  const onDelete = async (id: string) => {
    if (!confirm("Delete this tenant?")) return;
    await deleteTenant(id);
    void load();
  };

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    void load();
  };

  if (loading) return <div>Loading…</div>;
  if (err) return <div className="text-red-600 text-sm">{err}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Tenants</h1>
        <div className="flex items-center gap-2">
          <form onSubmit={onSearch} className="flex items-center gap-2">
            <input
              className="border rounded px-3 py-2 text-sm"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="px-3 py-2 border rounded" type="submit">
              Search
            </button>
          </form>
          <button
            className="px-3 py-2 rounded bg-slate-900 text-white"
            onClick={() => nav("new")}
          >
            New Tenant
          </button>
        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Code</th>
              <th className="px-3 py-2">Sender ID</th>
              <th className="px-3 py-2 w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{r.name}</td>
                <td className="px-3 py-2">{r.code}</td>
                <td className="px-3 py-2">
                  {r.sender_id || <span className="text-gray-400">—</span>}
                </td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <Link to={r.id} className="px-2 py-1 border rounded">
                      Edit
                    </Link>
                    <button
                      onClick={() => onDelete(r.id)}
                      className="px-2 py-1 border rounded text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td className="px-3 py-6 text-center text-gray-500" colSpan={4}>
                  No tenants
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
