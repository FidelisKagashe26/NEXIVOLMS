import http from "./http";
import { Paginated } from "./common";

export type GLAccount = {
  id: string;
  code: string;
  name: string;
  type: string;
  created_at: string;
  updated_at: string;
};

export type JournalEntry = {
  id: string;
  // ongeza fields halisi za journal yako
};

export async function listAccounts(params?: { page?: number; search?: string; ordering?: string }): Promise<Paginated<GLAccount>> {
  const { data } = await http.get<Paginated<GLAccount>>("/api/v1/accounting/accounts/", { params });
  return data;
}

export async function createAccount(input: Pick<GLAccount, "code" | "name" | "type">): Promise<GLAccount> {
  const { data } = await http.post<GLAccount>("/api/v1/accounting/accounts/", input);
  return data;
}

export async function getAccount(id: string): Promise<GLAccount> {
  const { data } = await http.get<GLAccount>(`/api/v1/accounting/accounts/${id}/`);
  return data;
}

export async function updateAccount(id: string, input: Partial<Pick<GLAccount, "code" | "name" | "type">>): Promise<GLAccount> {
  const { data } = await http.patch<GLAccount>(`/api/v1/accounting/accounts/${id}/`, input);
  return data;
}

export async function deleteAccount(id: string): Promise<void> {
  await http.delete(`/api/v1/accounting/accounts/${id}/`);
}

export async function bootstrapAccounts(payload: unknown): Promise<unknown> {
  const { data } = await http.post<unknown>("/api/v1/accounting/accounts/bootstrap/", payload);
  return data;
}

export async function getJournal(id: string): Promise<JournalEntry> {
  const { data } = await http.get<JournalEntry>(`/api/v1/accounting/journals/${id}/`);
  return data;
}

export async function getTrialBalance(date_to?: string): Promise<Record<string, unknown>> {
  const { data } = await http.get<Record<string, unknown>>("/api/v1/accounting/trial-balance", {
    params: date_to ? { date_to } : undefined,
  });
  return data;
}
