import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { listClients, deleteClient } from "../api";
import type { ClientDTO, Paginated } from "../types";
import { computeClientCompletion } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const PAGE_SIZE = Number(
  (import.meta as unknown as { env: { VITE_PAGE_SIZE?: string } })?.env?.VITE_PAGE_SIZE || 10,
);

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path
      d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

function getRegistrationCompletion(r: ClientDTO): number | null {
  const maybe = (r as unknown as { registration_completion?: unknown }).registration_completion;
  return typeof maybe === "number" ? maybe : null;
}

export default function ListClients() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const search = params.get("search") || "";
  const qc = useQueryClient();
  const { t } = useI18n("common");

  const clientsQ = useQuery<Paginated<ClientDTO>>({
    queryKey: ["clients", { page, search }],
    queryFn: () => listClients<ClientDTO>({ page, limit: PAGE_SIZE, search }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => deleteClient(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["clients"] });

      // Ukifuta item ya mwisho kwenye page ya juu, rudi nyuma page-1
      const current = qc.getQueryData<Paginated<ClientDTO>>(["clients", { page, search }]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set("page", String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: ClientDTO[] = clientsQ.data?.results ?? [];

  const fullName = (r: ClientDTO) => {
    const parts = [r.first_name, r.second_name, r.last_name].filter(Boolean);
    return parts.length ? parts.join(" ") : r.business_name ?? "";
  };

  const initials = (r: ClientDTO) =>
    [r.first_name, r.second_name, r.last_name]
      .filter(Boolean)
      .map((x) => x.trim()[0]?.toUpperCase())
      .join("")
      .slice(0, 2) ||
    (r.business_name?.trim()?.slice(0, 2)?.toUpperCase() ?? "C");

  const getCompletion = (r: ClientDTO) => {
    const server = getRegistrationCompletion(r);
    const raw = server ?? computeClientCompletion(r);

    if (Number.isNaN(raw)) return 0;
    return Math.max(0, Math.min(100, Math.round(raw)));
  };

  const renderCompletion = (r: ClientDTO, variant: "table" | "card") => {
    const completion = getCompletion(r);
    let barColor = PRIMARY;

    if (completion < 40) barColor = "#f97316";
    else if (completion < 90) barColor = SECONDARY;

    const widthClass = variant === "table" ? "w-24" : "w-full";

    return (
      <div className="flex items-center gap-2">
        <div className={`${widthClass} h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden`}>
          <div className="h-full rounded-full" style={{ width: `${completion}%`, background: barColor }} />
        </div>
        <span className="text-xs text-gray-600 dark:text-gray-300">{completion}%</span>
      </div>
    );
  };

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get("q") || "").trim();
    const next = new URLSearchParams(params);
    if (term) next.set("search", term);
    else next.delete("search");
    next.set("page", "1");
    setParams(next, { replace: true });
  }

  const go = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next, { replace: true });
  };

  const confirmDelete = (r: ClientDTO) => {
    const name = fullName(r) || r.phone || "this client";
    const ok = window.confirm(`${t("confirm_delete") || "Delete"}: ${name}?`);
    if (!ok) return;
    removeMut.mutate(r.id);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <style>{`
        .client-scroll { scrollbar-width: thin; scrollbar-color: ${SECONDARY} transparent; }
        .client-scroll::-webkit-scrollbar { height: 6px; }
        .client-scroll::-webkit-scrollbar-track { background: transparent; }
        .client-scroll::-webkit-scrollbar-thumb { background: ${SECONDARY}; border-radius: 9999px; }
      `}</style>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("clients_title") || "Clients"}</h1>

        <form onSubmit={onSearch} className="flex-1 flex gap-2 sm:max-w-xl">
          <div className="flex items-center gap-1 border rounded px-2 flex-1">
            <IconSearch />
            <input
              name="q"
              defaultValue={search}
              placeholder={t("search_placeholder") || "Search…"}
              className="py-2 text-sm bg-transparent outline-none w-full"
            />
          </div>
          <Link to="/clients/new">
            <Button
              type="button"
              className="text-xs sm:text-sm whitespace-nowrap"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              + {t("new_client") || "New Client"}
            </Button>
          </Link>
        </form>
      </div>

      <div className="h-px w-full" style={{ background: SECONDARY }} />

      {clientsQ.isError ? (
        <div className="text-sm text-red-600">{t("load_failed") || "Failed to load clients"}.</div>
      ) : clientsQ.isLoading ? (
        <div>{t("loading") || "Loading…"}</div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="space-y-3 sm:hidden">
            {rows.map((r, idx) => (
              <div key={r.id} className="border rounded-xl p-3 bg-white dark:bg-[#0f1115] shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-9 w-9 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 grid place-items-center text-[11px] font-medium shrink-0">
                      {r.profile_image_url ? (
                        <img src={r.profile_image_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span>{initials(r)}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{fullName(r) || "—"}</div>
                      <div className="text-[11px] text-gray-500 truncate">
                        {r.client_type === "BUSINESS" ? r.business_name || r.phone : r.email || r.phone}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-gray-500">#{(page - 1) * PAGE_SIZE + idx + 1}</span>
                </div>

                <div className="mt-2">{renderCompletion(r, "card")}</div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-gray-600 dark:text-gray-300">
                  <div>
                    <div className="uppercase text-[10px] opacity-70">{t("type") || "Type"}</div>
                    <div>{r.client_type}</div>
                  </div>
                  <div>
                    <div className="uppercase text-[10px] opacity-70">{t("gender") || "Gender"}</div>
                    <div>{r.gender ?? "—"}</div>
                  </div>
                  <div>
                    <div className="uppercase text-[10px] opacity-70">{t("phone") || "Phone"}</div>
                    <div className="truncate">{r.phone}</div>
                  </div>
                  <div>
                    <div className="uppercase text-[10px] opacity-70">{t("risk") || "Risk"}</div>
                    <div>{r.risk_level}</div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to={`/clients/${r.id}`} className="flex-1">
                    <Button type="button" variant="outline" className="w-full text-xs" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                      {t("view") || "View"}
                    </Button>
                  </Link>
                  <Link to={`/clients/${r.id}/edit`} className="flex-1">
                    <Button type="button" variant="outline" className="w-full text-xs" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                      {t("edit") || "Edit"}
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 text-xs border-red-300 text-red-600 disabled:opacity-50"
                    onClick={() => confirmDelete(r)}
                    disabled={removeMut.isPending}
                  >
                    {removeMut.isPending ? t("deleting") || "Deleting…" : t("delete") || "Delete"}
                  </Button>
                </div>
              </div>
            ))}

            {!rows.length && (
              <div className="py-6 text-center text-gray-500 text-sm">
                {search ? t("empty_clients_search") || "No clients match your search" : t("empty_clients") || "No clients"}
              </div>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block">
            <div className="overflow-x-auto border rounded client-scroll">
              <table className="min-w-[1040px] w-full text-sm">
                <thead className="bg-gray-50 dark:bg-[#0f1115] text-left">
                  <tr>
                    <th className="px-3 py-2 w-12 sticky left-0 z-10 bg-white dark:bg-[#0f1115]">#</th>
                    <th className="px-3 py-2">{t("name") || "Name"}</th>
                    <th className="px-3 py-2">{t("client_completion") || "Completion"}</th>
                    <th className="px-3 py-2">{t("type") || "Type"}</th>
                    <th className="px-3 py-2">{t("gender") || "Gender"}</th>
                    <th className="px-3 py-2">{t("phone") || "Phone"}</th>
                    <th className="px-3 py-2">{t("email") || "Email"}</th>
                    <th className="px-3 py-2">{t("risk") || "Risk"}</th>
                    <th className="px-3 py-2">{t("active") || "Active"}</th>
                    <th className="px-3 py-2 w-64 sticky right-0 z-10 bg-white dark:bg-[#0f1115]">{t("actions") || "Actions"}</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((r, idx) => (
                    <tr key={r.id} className="border-t hover:bg-gray-50 dark:hover:bg-[#111827]">
                      <td className="px-3 py-2 sticky left-0 z-10 bg-white dark:bg-[#0f1115]">
                        {(page - 1) * PAGE_SIZE + idx + 1}
                      </td>

                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 grid place-items-center text-[11px] font-medium shrink-0">
                            {r.profile_image_url ? (
                              <img src={r.profile_image_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span>{initials(r)}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate">{fullName(r) || "—"}</div>
                            <div className="text-xs text-gray-500 truncate">
                              {r.client_type === "BUSINESS" ? r.business_name || r.phone : r.email || r.phone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-2">{renderCompletion(r, "table")}</td>
                      <td className="px-3 py-2">{r.client_type}</td>
                      <td className="px-3 py-2">{r.gender ?? "—"}</td>
                      <td className="px-3 py-2">{r.phone}</td>
                      <td className="px-3 py-2">{r.email ?? "—"}</td>
                      <td className="px-3 py-2">{r.risk_level}</td>
                      <td className="px-3 py-2">{r.is_active ? t("yes") || "Yes" : t("no") || "No"}</td>

                      <td className="px-3 py-2 sticky right-0 z-10 bg-white dark:bg-[#0f1115]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link to={`/clients/${r.id}`}>
                            <Button type="button" variant="outline" className="text-xs sm:text-sm" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                              {t("view") || "View"}
                            </Button>
                          </Link>
                          <Link to={`/clients/${r.id}/edit`}>
                            <Button type="button" variant="outline" className="text-xs sm:text-sm" style={{ borderColor: PRIMARY, color: PRIMARY }}>
                              {t("edit") || "Edit"}
                            </Button>
                          </Link>
                          <Button
                            type="button"
                            variant="outline"
                            className="text-xs sm:text-sm border-red-300 text-red-600 disabled:opacity-50"
                            onClick={() => confirmDelete(r)}
                            disabled={removeMut.isPending}
                          >
                            {removeMut.isPending ? t("deleting") || "Deleting…" : t("delete") || "Delete"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {!rows.length && (
                    <tr>
                      <td colSpan={10} className="px-3 py-6 text-center text-gray-500">
                        {search ? t("empty_clients_search") || "No clients match your search" : t("empty_clients") || "No clients"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {!!clientsQ.data && (clientsQ.data.next || clientsQ.data.previous) && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            className="text-xs sm:text-sm"
            style={{ borderColor: PRIMARY, color: PRIMARY }}
            disabled={!clientsQ.data.previous || page <= 1}
            onClick={() => go(page - 1)}
          >
            {t("prev") || "Prev"}
          </Button>
          <span className="text-sm">
            {(t("page") || "Page")} {page}
          </span>
          <Button
            type="button"
            variant="outline"
            className="text-xs sm:text-sm"
            style={{ borderColor: PRIMARY, color: PRIMARY }}
            disabled={!clientsQ.data.next}
            onClick={() => go(page + 1)}
          >
            {t("next") || "Next"}
          </Button>
        </div>
      )}
    </div>
  );
}
