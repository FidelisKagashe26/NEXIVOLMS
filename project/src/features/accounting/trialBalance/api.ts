// src/features/accounting/trialBalance/api.ts
import api from "@/lib/axios";

/** Local QS builder (hakuna dependency ya nje) */
function qs(params: Record<string, string | number | undefined> = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const usp = new URLSearchParams();
  for (const [k, v] of entries) usp.append(k, String(v));
  return `?${usp.toString()}`;
}

/** Types for trial balance response */
export type TBRow = {
  account: { id: string; code: string; name: string; type: string };
  debit: string;   // decimal string
  credit: string;  // decimal string
  balance: string; // decimal string
};

export type TrialBalanceDTO = {
  as_of?: string;               // Optional date echo
  rows: TBRow[];
  totals: { debit: string; credit: string; balance: string };
};

export async function getTrialBalance(params: { date_to?: string } = {}): Promise<TrialBalanceDTO> {
  // OpenAPI: GET /api/v1/accounting/trial-balance?date_to=YYYY-MM-DD
  const res = await api.get("/api/v1/accounting/trial-balance" + qs(params));
  return res.data as TrialBalanceDTO;
}
