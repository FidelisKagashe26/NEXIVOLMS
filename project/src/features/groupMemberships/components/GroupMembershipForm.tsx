import React, { useEffect, useMemo, useState } from "react";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { listGroups } from "../../groups/api";
import { listClients } from "../../clients/api";
import type { GroupDTO } from "../../groups/types";
import type { ClientDTO } from "../../clients/types";
import type { GroupMembershipCreate, GroupRole } from "../types";
import type { Option } from "../../../components/ui/Select";
import { useI18n } from "@/i18n/useI18n";

/* theme helpers */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

type Paginated<T> = { results: T[]; next?: string | null; previous?: string | null };

interface Props {
  initial?: GroupMembershipCreate;
  onSubmit(values: GroupMembershipCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: GroupMembershipCreate = {
  role: "member",
  group: "",
  client: ""
};

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

const GroupMembershipForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const { t } = useI18n("common");
  const [v, setV] = useState<GroupMembershipCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof GroupMembershipCreate>(k: K, val: GroupMembershipCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  const [groups, setGroups] = useState<GroupDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const g = await listGroups({ page: 1 }) as Paginated<GroupDTO>;
        setGroups(Array.isArray(g?.results) ? g.results : []);
      } catch {
        setGroups([]);
      }
      try {
        const c = await listClients<ClientDTO>({ page: 1 }) as Paginated<ClientDTO>;
        setClients(Array.isArray(c?.results) ? c.results : []);
      } catch {
        setClients([]);
      }
    })();
  }, []);

  const groupOptions: Option[] = useMemo(
    () => groups.map((g) => ({ value: g.id, label: `${g.code} — ${g.name}` })),
    [groups]
  );

  const clientOptions: Option[] = useMemo(
    () =>
      clients.map((c) => ({
        value: c.id,
        label:
          c.client_type === "PERSON"
            ? [c.first_name ?? "", c.last_name ?? ""].filter(Boolean).join(" ")
            : (c.business_name ?? c.phone)
      })),
    [clients]
  );

  const roleOptions: Option[] = useMemo(
    () => ([
      { value: "member",    label: t("role_member") },
      { value: "chair",     label: t("role_chair") },
      { value: "secretary", label: t("role_secretary") },
      { value: "treasurer", label: t("role_treasurer") }
    ]),
    [t]
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit(v);
      }}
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
        <Select
          label={t("client")}
          value={v.client}
          onChange={(e) => set("client", e.target.value)}
          options={clientOptions}
          required
          className={toneInput}
        />
        <Select
          label={t("role")}
          value={v.role as GroupRole}
          onChange={(e) => set("role", e.target.value as GroupRole)}
          options={roleOptions}
          required
          className={toneInput}
        />
      </div>
      <Button
        type="submit"
        disabled={submitting}
        className="text-white"
        style={{ background: PRIMARY }}
      >
        {submitting ? t("saving") : t("save")}
      </Button>
    </form>
  );
};

export default GroupMembershipForm;
