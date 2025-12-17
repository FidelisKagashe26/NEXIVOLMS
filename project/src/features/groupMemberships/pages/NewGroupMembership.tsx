import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createGroupMembership } from "../api";
import GroupMembershipForm from "../components/GroupMembershipForm";
import type { GroupMembershipCreate, GroupRole } from "../types";
import { useI18n } from "@/i18n/useI18n";

/* theme */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const NewGroupMembership: React.FC = () => {
  const [params] = useSearchParams();
  const preGroup = params.get("group") ?? "";
  const nav = useNavigate();
  const { t } = useI18n("common");

  const mut = useMutation({
    mutationFn: (payload: GroupMembershipCreate) => createGroupMembership(payload),
    onSuccess: () => nav("/group-memberships", { replace: true })
  });

  const initial: GroupMembershipCreate = {
    group: preGroup,
    client: "",
    role: "member" as GroupRole
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold">{t("new_membership")}</h1>
      <div className="h-px w-full" style={{ background: SECONDARY }} />
      <GroupMembershipForm
        initial={initial}
        onSubmit={(v) => mut.mutate(v)}
        submitting={mut.isPending}
      />
    </div>
  );
};

export default NewGroupMembership;
