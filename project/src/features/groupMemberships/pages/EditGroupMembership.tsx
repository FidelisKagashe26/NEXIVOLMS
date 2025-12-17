import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getGroupMembership, updateGroupMembership } from "../api";
import GroupMembershipForm from "../components/GroupMembershipForm";
import type { GroupMembershipCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

/* theme */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const EditGroupMembership: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const { data, isLoading } = useQuery({
    queryKey: ["groupMembership", id],
    queryFn: () => getGroupMembership(id!),
    enabled: !!id
  });

  const mut = useMutation({
    mutationFn: (payload: GroupMembershipCreate) => updateGroupMembership(id!, payload),
    onSuccess: () => nav("/group-memberships", { replace: true })
  });

  if (!id) return <div className="text-red-600 text-sm">{t("invalid_id")}</div>;
  if (isLoading || !data) return <div>{t("loading")}</div>;

  const initial: GroupMembershipCreate = {
    group: data.group,
    client: data.client,
    role: data.role
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold">{t("edit_membership")}</h1>
      <div className="h-px w-full" style={{ background: SECONDARY }} />
      <GroupMembershipForm
        initial={initial}
        onSubmit={(v) => mut.mutate(v)}
        submitting={mut.isPending}
      />
    </div>
  );
};

export default EditGroupMembership;
