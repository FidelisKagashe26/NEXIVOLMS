import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getTenant } from "../api";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

const Swatch = ({ color }: { color?: string | null }) => {
  const val = color || "";
  return (
    <span
      className="inline-block h-4 w-6 rounded border align-middle ml-2"
      style={{ background: val || "transparent", borderColor: val || "currentColor" }}
      title={val}
      aria-label={val}
    />
  );
};

const ViewTenant: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n("tenants");
  const border = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const { data, isLoading, error } = useQuery({
    queryKey: ["tenant", id],
    queryFn: () => getTenant(id!),
    enabled: !!id,
  });

  if (isLoading || !id) return <div>{t("loading")}</div>;
  if (error) {
    const msg = error instanceof Error ? error.message : t("failed_load");
    return <div className="text-sm text-red-600">{msg}</div>;
    }
  if (!data) return <div>{t("not_found")}</div>;

  return (
    <div
      className="rounded-xl border p-4 bg-white dark:bg-[#0b0e13] dark:border-gray-700"
      style={{ borderTopColor: border, borderTopWidth: 3 }}
    >
      <h1 className="text-xl font-semibold mb-3">
        {data.name} <span className="text-gray-500">({data.code})</span>
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-gray-500 dark:text-gray-400">{t("primary_color")}</div>
          <div>{data.primary_color ?? "—"} <Swatch color={data.primary_color} /></div>
        </div>
        <div>
          <div className="text-gray-500 dark:text-gray-400">{t("secondary_color")}</div>
          <div>{data.secondary_color ?? "—"} <Swatch color={data.secondary_color} /></div>
        </div>
        <div>
          <div className="text-gray-500 dark:text-gray-400">{t("sender_id")}</div>
          <div>{data.sender_id ?? "—"}</div>
        </div>
      </div>
    </div>
  );
};

export default ViewTenant;
