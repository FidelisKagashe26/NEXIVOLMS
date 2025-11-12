// src/features/accounting/journals/api.ts
import api from "../../../lib/axios";
import type { JournalEntryCreate, JournalEntryDTO, JournalEntryPage, ListParams } from "./types";

/** Local qs */
function qs(params: ListParams = {}): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const usp = new URLSearchParams();
  for (const [k, v] of entries) usp.append(k, String(v));
  return `?${usp.toString()}`;
}

/** GET /api/v1/accounting/journals/ */
export async function listJournals(params: ListParams = {}): Promise<JournalEntryPage> {
  const res = await api.get("/api/v1/accounting/journals/" + qs(params));
  const d = res.data;
  if (Array.isArray(d)) {
    return { count: d.length, next: null, previous: null, results: d as JournalEntryDTO[] };
  }
  return d as JournalEntryPage;
}

/** GET /api/v1/accounting/journals/{id}/ */
export async function getJournal(id: string): Promise<JournalEntryDTO> {
  const res = await api.get(`/api/v1/accounting/journals/${id}/`);
  return res.data as JournalEntryDTO;
}

/** POST /api/v1/accounting/journals/ */
export async function createJournal(body: JournalEntryCreate): Promise<JournalEntryDTO> {
  const res = await api.post(`/api/v1/accounting/journals/`, body);
  return res.data as JournalEntryDTO;
}
