import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createGroup } from "../api";
import GroupForm from "../components/GroupForm";
import type { GroupCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const NewGroup: React.FC = () => {
  const nav = useNavigate();
  const { t } = useI18n("common");

  const mut = useMutation({
    mutationFn: (payload: GroupCreate) => createGroup(payload),
    onSuccess: () => nav("/groups", { replace: true }),
  });

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold">{t("new_group") || "New Group"}</h1>
      <div className="h-px w-full" style={{ background: SECONDARY }} />
      <GroupForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewGroup;
