import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getGroup } from "../api";
import { useI18n } from "@/i18n/useI18n";

/* theme helpers */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const ViewGroup: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n("common");

  const { data, isLoading } = useQuery({
    queryKey: ["group", id],
    queryFn: () => getGroup(id!),
    enabled: !!id,
  });

  if (!id) return <div className="text-red-600 text-sm">{t("invalid_id") || "Invalid id"}</div>;
  if (isLoading || !data) return <div>{t("loading") || "Loading…"}</div>;

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{data.name}</h1>
        <Link
          to={`/groups/${data.id}/edit`}
          className="px-2 py-1 border rounded text-sm"
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("edit") || "Edit"}
        </Link>
      </div>

      <div className="h-px w-full" style={{ background: SECONDARY }} />

      <div className="card card-p">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <div className="text-gray-500">{t("code") || "Code"}</div>
            <div>{data.code}</div>
          </div>
          <div>
            <div className="text-gray-500">Tenant</div>
            <div>{data.tenant ?? "-"}</div>
          </div>
          <div>
            <div className="text-gray-500">ID</div>
            <div>{data.id}</div>
          </div>
        </div>
        <div className="mt-3 text-sm text-gray-500">
          {t("groups_hint") || "Manage members & meetings from the Groups section."}
        </div>
      </div>

      <div className="flex gap-3 text-sm">
        <Link to="/groups" className="underline">{t("back_to_list") || "Back to list"}</Link>
        <Link
          to={`/groups/${data.id}/edit`}
          className="px-2 py-1 border rounded"
          style={{ borderColor: PRIMARY, color: PRIMARY }}
        >
          {t("edit") || "Edit"}
        </Link>
      </div>
    </div>
  );
};

export default ViewGroup;
