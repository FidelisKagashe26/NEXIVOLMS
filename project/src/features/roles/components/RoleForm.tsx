import React, { useEffect, useMemo, useState } from "react";
import type { Role } from "../types";
import { AvailablePermission, getAvailablePermissions } from "../api";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

type Props = {
  initial?: Partial<Role>;
  loading?: boolean;
  onSubmit: (payload: { name: string; permissions: string[] }) => Promise<void> | void;
};

export default function RoleForm({ initial, loading, onSubmit }: Props) {
  const { t } = useI18n("common");
  const [name, setName] = useState(initial?.name ?? "");
  const [selected, setSelected] = useState<string[]>(initial?.permissions ?? []);
  const [allPerms, setAllPerms] = useState<AvailablePermission[]>([]);
  const [filter, setFilter] = useState("");

  const palette = useMemo(
    () => ({
      primary: cssVar("--color-primary", "#4f46e5"),
      secondary: cssVar("--color-secondary", "#06b6d4"),
    }),
    []
  );

  useEffect(() => {
    setName(initial?.name ?? "");
    setSelected(initial?.permissions ?? []);
  }, [initial]);

  useEffect(() => {
    (async () => {
      try {
        setAllPerms(await getAvailablePermissions());
      } catch {
        setAllPerms([]);
      }
    })();
  }, []);

  const displayPerm = (p: AvailablePermission) => (typeof p === "string" ? p : p.codename);
  const labelPerm = (p: AvailablePermission) =>
    typeof p === "string" ? p : `${p.app_label}.${p.codename}`;

  const filtered = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return allPerms;
    return allPerms.filter((p) => labelPerm(p).toLowerCase().includes(f));
  }, [allPerms, filter]);

  const visibleCodes = filtered.map((p) => displayPerm(p));
  const visibleSelected = selected.filter((code) => visibleCodes.includes(code));
  const allVisibleChecked = visibleSelected.length > 0 && visibleSelected.length === visibleCodes.length;

  const toggle = (perm: string) => {
    setSelected((prev) => (prev.includes(perm) ? prev.filter((x) => x !== perm) : [...prev, perm]));
  };

  const toggleVisible = () => {
    setSelected((prev) =>
      allVisibleChecked ? prev.filter((c) => !visibleCodes.includes(c)) : Array.from(new Set([...prev, ...visibleCodes]))
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, permissions: selected });
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-1">
        <label className="text-sm">{t("role_name")}</label>
        <input
          className="border rounded px-3 py-2 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">{t("permissions")}</label>
          <div className="flex items-center gap-2">
            <input
              placeholder={t("permission_filter_placeholder")}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border rounded px-2 py-1 text-sm bg-white dark:bg-[#0f1115] border-gray-300 dark:border-gray-700"
            />
            <button
              type="button"
              onClick={toggleVisible}
              className="px-2 py-1 text-xs rounded border"
              style={{
                borderColor: palette.secondary,
                color: allVisibleChecked ? "#fff" : palette.secondary,
                background: allVisibleChecked ? palette.secondary : "transparent",
              }}
            >
              {allVisibleChecked ? t("clear_visible") : t("select_visible")}
            </button>
          </div>
        </div>

        <div className="max-h-64 overflow-auto border rounded p-2 bg-white dark:bg-[#0f1115] border-gray-200 dark:border-gray-800">
          {filtered.map((p, idx) => {
            const code = displayPerm(p);
            const id = `perm-${idx}`;
            return (
              <label key={id} htmlFor={id} className="flex items-center gap-2 py-1 cursor-pointer">
                <input id={id} type="checkbox" checked={selected.includes(code)} onChange={() => toggle(code)} />
                <span className="text-sm">{labelPerm(p)}</span>
              </label>
            );
          })}
          {!filtered.length && <div className="text-sm text-gray-500">{t("no_permissions")}</div>}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded text-sm"
          style={{ background: palette.primary, color: "#fff" }}
        >
          {loading ? t("saving") : t("save")}
        </button>
      </div>
    </form>
  );
}
