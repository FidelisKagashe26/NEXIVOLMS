import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getMeeting, updateMeeting } from "../api";
import MeetingForm from "../components/MeetingForm";
import type { MeetingCreate } from "../types";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SECONDARY = cssVar("--color-secondary", "#06b6d4");

const EditMeeting: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t } = useI18n("common");

  const { data, isLoading } = useQuery({
    queryKey: ["meeting", id],
    queryFn: () => getMeeting(id!),
    enabled: !!id
  });

  const mut = useMutation({
    mutationFn: (payload: MeetingCreate) => updateMeeting(id!, payload),
    onSuccess: () => nav("/meetings", { replace: true })
  });

  if (!id) return <div className="text-red-600 text-sm">{t("invalid_id")}</div>;
  if (isLoading || !data) return <div>{t("loading")}</div>;

  const initial: MeetingCreate = {
    group: data.group,
    scheduled_at: data.scheduled_at,
    location: data.location,
    notes: data.notes
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold">{t("edit_meeting")}</h1>
      <div className="h-px w-full" style={{ background: SECONDARY }} />
      <MeetingForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};
export default EditMeeting;
