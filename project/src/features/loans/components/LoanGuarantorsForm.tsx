import React, { useEffect, useMemo, useState } from "react";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { listClients } from "../../clients/api";
import type { ClientDTO } from "../../clients/types";
import type { Option } from "../../../components/ui/Select";
import { useI18n } from "@/i18n/useI18n";

type Paginated<T> = { results: T[]; next?: string | null; previous?: string | null };

interface Props {
  value: string[];
  onChange(next: string[]): void;
  disabled?: boolean;
}

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

export default function LoanGuarantorsForm({ value, onChange, disabled }: Props) {
  const { t } = useI18n("common");
  const [clients, setClients] = useState<ClientDTO[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const c = await listClients<ClientDTO>({ page: 1, limit: 200 }) as Paginated<ClientDTO>;
        setClients(Array.isArray(c?.results) ? c.results : []);
      } catch {
        setClients([]);
      }
    })();
  }, []);

  const clientOptions: Option[] = useMemo(
    () =>
      clients.map((c) => ({
        value: c.id,
        label:
          c.client_type === "PERSON"
            ? [c.first_name ?? "", c.last_name ?? ""].filter(Boolean).join(" ") || (c.phone ?? "")
            : (c.business_name ?? c.phone ?? ""),
      })),
    [clients]
  );

  const addGuarantor = () => {
    if (disabled) return;
    onChange([...value, ""]);
  };

  const update = (index: number, id: string) => {
    const next = [...value];
    next[index] = id;
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const optionsFor = (current: string): Option[] => {
    const used = new Set(value.filter(Boolean));
    return clientOptions.filter((o) => o.value === current || !used.has(o.value));
  };

  return (
    <div className="space-y-4">
      {value.map((id, index) => (
        <div key={`${id}-${index}`} className="flex items-end gap-2">
          <div className="flex-1">
            <Select
              label={`${t("guarantor_title") || "Guarantor"} ${index + 1}`}
              value={id}
              onChange={(e) => update(index, e.target.value)}
              options={optionsFor(id)}
              required
              className={toneInput}
              disabled={disabled}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="text-xs border-red-300 text-red-600"
            onClick={() => remove(index)}
            disabled={disabled}
          >
            {t("remove_guarantor") || "Remove guarantor"}
          </Button>
        </div>
      ))}

      <Button type="button" onClick={addGuarantor} className="text-xs sm:text-sm" disabled={disabled}>
        + {t("add_guarantor") || "Add guarantor"}
      </Button>

      <p className="text-xs text-gray-500 dark:text-gray-300">
        {t("guarantor_hint") ||
          "You can add one or more guarantors (for example 2 or 3) depending on your policy."}
      </p>
    </div>
  );
}
