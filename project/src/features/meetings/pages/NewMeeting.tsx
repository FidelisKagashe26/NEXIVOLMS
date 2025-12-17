import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createMeeting } from "../api";
import MeetingForm from "../components/MeetingForm";
import type { MeetingCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const NewMeeting: React.FC = () => {
  const [params] = useSearchParams();
  const preGroup = params.get("group__id") ?? "";
  const nav = useNavigate();
  const { t } = useI18n("common");

  const mut = useMutation({
    mutationFn: (payload: MeetingCreate) => createMeeting(payload),
    onSuccess: () => nav("/meetings", { replace: true })
  });

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold">{t("new_meeting")}</h1>
      <div className="h-px w-full" style={{ background: SECONDARY }} />
      <MeetingForm
        initial={{ group: preGroup, scheduled_at: "", location: "", notes: "" }}
        onSubmit={(v) => mut.mutate(v)}
        submitting={mut.isPending}
      />
    </div>
  );
};
export default NewMeeting;
