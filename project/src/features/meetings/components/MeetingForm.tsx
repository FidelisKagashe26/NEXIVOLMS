import React, { useEffect, useMemo, useState } from "react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { listGroups } from "../../groups/api";
import type { GroupDTO } from "../../groups/types";
import type { MeetingCreate } from "../types";
import type { Option } from "../../../components/ui/Select";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

type Paginated<T> = { results: T[]; next?: string | null; previous?: string | null };

interface Props {
  initial?: MeetingCreate;
  onSubmit(values: MeetingCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: MeetingCreate = {
  group: "",
  scheduled_at: "",
  location: "",
  notes: ""
};

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

const MeetingForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");
  const [v, setV] = useState<MeetingCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof MeetingCreate>(k: K, val: MeetingCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  const [groups, setGroups] = useState<GroupDTO[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const p = await listGroups({ page: 1 }) as Paginated<GroupDTO>;
        setGroups(Array.isArray(p?.results) ? p.results : []);
      } catch {
        setGroups([]);
      }
    })();
  }, []);

  const groupOptions: Option[] = useMemo(
    () => groups.map((g) => ({ value: g.id, label: `${g.code} — ${g.name}` })),
    [groups]
  );

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); void onSubmit(v); }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label={t("group")}
          value={v.group}
          onChange={(e) => set("group", e.target.value)}
          options={groupOptions}
          required
          className={toneInput}
        />
        <Input
          label={t("scheduled_at")}
          type="datetime-local"
          value={v.scheduled_at}
          onChange={(e) => set("scheduled_at", e.target.value)}
          required
          className={toneInput}
        />
        <Input
          label={t("location")}
          value={v.location ?? ""}
          onChange={(e) => set("location", e.target.value)}
          className={toneInput}
        />
      </div>
      <Input
        label={t("notes")}
        value={v.notes ?? ""}
        onChange={(e) => set("notes", e.target.value)}
        className={toneInput}
      />
      <Button type="submit" disabled={submitting} className="text-white" style={{ background: PRIMARY }}>
        {submitting ? t("saving") : t("save")}
      </Button>
    </form>
  );
};
export default MeetingForm;
