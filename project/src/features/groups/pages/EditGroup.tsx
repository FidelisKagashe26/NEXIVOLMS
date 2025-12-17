import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getGroup, updateGroup } from "../api";
import GroupForm from "../components/GroupForm";
import type { GroupCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

/* theme var */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const EditGroup: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const { data, isLoading } = useQuery({
    queryKey: ["group", id],
    queryFn: () => getGroup(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: GroupCreate) => updateGroup(id!, payload),
    onSuccess: () => nav("/groups", { replace: true }),
  });

  if (!id) return <div className="text-red-600 text-sm">{t("invalid_id") || "Invalid id"}</div>;
  if (isLoading || !data) return <div>{t("loading") || "Loading…"}</div>;

  const initial: GroupCreate = {
    code: data.code,
    name: data.name,
    tenant: data.tenant ?? null,
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold">{t("edit_group") || "Edit Group"}</h1>
      <div className="h-px w-full" style={{ background: SECONDARY }} />
      <GroupForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditGroup;
