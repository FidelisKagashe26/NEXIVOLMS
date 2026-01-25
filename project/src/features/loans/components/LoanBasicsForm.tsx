// src/features/loans/components/LoanBasicsForm.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { listBranches } from "../../branches/api";
import { listClients } from "../../clients/api";
import { listGroups } from "../../groups/api";
import { listLoanProducts } from "../../products/loanProducts/api";
import type { LoanCreate } from "../types";
import type { BranchDTO } from "../../branches/types";
import type { ClientDTO } from "../../clients/types";
import type { GroupDTO } from "../../groups/types";
import type { LoanProductDTO } from "../../products/loanProducts/types";
import type { Option } from "../../../components/ui/Select";
import { useI18n } from "@/i18n/useI18n";

type Paginated<T> = { results: T[]; next?: string | null; previous?: string | null };

const toneInput =
  "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
  "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
  "focus:outline-none focus:ring-2 focus:ring-offset-0";

export default function LoanBasicsForm({ value, onChange }: { value: LoanCreate; onChange(v: LoanCreate): void }) {
  const { t } = useI18n("common");
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);
  const [groups, setGroups] = useState<GroupDTO[]>([]);
  const [products, setProducts] = useState<LoanProductDTO[]>([]);

  function set<K extends keyof LoanCreate>(k: K, v: LoanCreate[K]) { onChange({ ...value, [k]: v }); }

  const setClient = (id: string) => {
    const next: LoanCreate = { ...value, client: id || null };
    if (id) next.group = null;
    onChange(next);
  };

  const setGroup = (id: string) => {
    const next: LoanCreate = { ...value, group: id || null };
    if (id) {
      next.client = null;
      next.guarantors = [];
    }
    onChange(next);
  };

  useEffect(() => {
    (async () => {
      try {
        const p = await listLoanProducts({ page: 1, limit: 200 }) as Paginated<LoanProductDTO>;
        setProducts(Array.isArray(p?.results) ? p.results : []);
      } catch {
        setProducts([]);
      }
      try {
        const b = await listBranches({ page: 1, limit: 200 }) as Paginated<BranchDTO>;
        setBranches(Array.isArray(b?.results) ? b.results : []);
      } catch {
        setBranches([]);
      }
      try {
        const c = await listClients<ClientDTO>({ page: 1, limit: 200 }) as Paginated<ClientDTO>;
        setClients(Array.isArray(c?.results) ? c.results : []);
      } catch {
        setClients([]);
      }
      try {
        const g = await listGroups({ page: 1, limit: 200 }) as Paginated<GroupDTO>;
        setGroups(Array.isArray(g?.results) ? g.results : []);
      } catch {
        setGroups([]);
      }
    })();
  }, []);

  const productOptions: Option[] = useMemo(
    () => products.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` })),
    [products]
  );
  const branchOptions: Option[] = useMemo(
    () => branches.map((b) => ({ value: b.id, label: `${b.code} - ${b.name}` })),
    [branches]
  );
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
  const groupOptions: Option[] = useMemo(
    () => groups.map((g) => ({ value: g.id, label: `${g.code} - ${g.name}` })),
    [groups]
  );

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <Input
        label={`${t("code")} (${t("optional")})`}
        value={value.code ?? ""}
        onChange={(e)=>set("code", e.target.value || undefined)}
        className={toneInput}
      />
      <Select
        label={t("product")}
        value={value.product}
        onChange={(e)=>set("product", e.target.value)}
        options={productOptions}
        required
        className={toneInput}
      />
      <Select
        label={`${t("branch")} (${t("optional")})`}
        value={value.branch ?? ""}
        onChange={(e)=>set("branch", e.target.value || null)}
        options={branchOptions}
        className={toneInput}
      />
      <Select
        label={`${t("client")} (${t("optional")})`}
        value={value.client ?? ""}
        onChange={(e)=>setClient(e.target.value)}
        options={clientOptions}
        className={toneInput}
      />
      <Select
        label={`${t("group")} (${t("optional")})`}
        value={value.group ?? ""}
        onChange={(e)=>setGroup(e.target.value)}
        options={groupOptions}
        className={toneInput}
      />
      <div className="sm:col-span-2 text-xs text-gray-500 dark:text-gray-300">
        {t("loan_borrower_hint") || "Select either a client (individual loan) or a group (group loan)."}
      </div>
      <Input
        label={t("principal")}
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0"
        value={value.principal}
        onChange={(e)=>set("principal", e.target.value)}
        required
        className={toneInput}
      />
      <Input
        label={`${t("term")} (#)`}
        type="number"
        min="1"
        value={value.term}
        onChange={(e)=>set("term", Number(e.target.value) || 0)}
        required
        className={toneInput}
      />
      <Input
        label={t("start")}
        type="date"
        value={value.start_date ?? ""}
        onChange={(e)=>set("start_date", e.target.value || null)}
        className={toneInput}
      />
    </div>
  );
}
