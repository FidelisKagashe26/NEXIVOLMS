import api from "../../lib/axios";
import type {
  ClientCreate,
  ClientDTO,
  ClientKYCUpsert,
  GovernmentIDDTO,
  GovernmentIDMultipartPayload,
  GovernmentIDUpdatePayload,
  Paginated,
  ClientFormFieldsConfigDTO,
} from "./types";

type FieldMode = "ON" | "OFF";

function toQuery(params?: Record<string, unknown>): string {
  const p = new URLSearchParams();
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null) continue;
      if (Array.isArray(v)) v.forEach((it) => p.append(k, String(it)));
      else p.append(k, String(v));
    }
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

function isFile(x: unknown): x is File {
  return typeof File !== "undefined" && x instanceof File;
}

function append(form: FormData, key: string, value: unknown) {
  if (value === undefined || value === null) return;
  if (value instanceof Blob) form.append(key, value);
  else form.append(key, String(value));
}

/**
 * ClientCreate -> FormData (for profile_image support)
 */
function clientToFormData(c: ClientCreate): FormData {
  const fd = new FormData();

  const entries: [string, unknown][] = [
    ["client_type", c.client_type],
    ["first_name", c.first_name ?? ""],
    ["second_name", c.second_name ?? ""],
    ["last_name", c.last_name ?? ""],
    ["business_name", c.business_name ?? ""],
    ["gender", c.gender ?? ""],

    ["phone", c.phone],
    ["alt_phone", c.alt_phone ?? ""],
    ["whatsapp_phone", c.whatsapp_phone ?? ""],
    ["email", c.email ?? ""],

    ["nida_id", c.nida_id ?? ""],
    ["tin", c.tin ?? ""],

    ["date_of_birth", c.date_of_birth ?? ""],
    ["monthly_income", c.monthly_income ?? ""],
    ["monthly_expenses", c.monthly_expenses ?? ""],

    ["address_line1", c.address_line1 ?? ""],
    ["ward", c.ward ?? ""],
    ["district", c.district ?? ""],
    ["region", c.region ?? ""],
    ["country", c.country ?? "Tanzania"],

    ["risk_level", c.risk_level],
    ["risk_reason", c.risk_reason ?? ""],
    ["is_blacklisted", c.is_blacklisted ?? false],
    ["blacklisted_at", c.blacklisted_at ?? ""],
    ["blacklisted_reason", c.blacklisted_reason ?? ""],
    ["is_active", c.is_active],
    ["notes", c.notes ?? ""],

    ["marital_status", c.marital_status ?? ""],
    ["dependants_count", c.dependants_count ?? 0],
    ["household_size", c.household_size ?? 0],
    ["is_home_owned", c.is_home_owned ?? false],

    ["emergency_contact_name", c.emergency_contact_name ?? ""],
    ["emergency_contact_phone", c.emergency_contact_phone ?? ""],
    ["emergency_contact_relationship", c.emergency_contact_relationship ?? ""],

    ["employment_type", c.employment_type ?? ""],
    ["employer_name", c.employer_name ?? ""],
    ["job_title", c.job_title ?? ""],
    ["employment_duration_months", c.employment_duration_months ?? ""],

    ["business_type", c.business_type ?? ""],
    ["business_location_description", c.business_location_description ?? ""],
    ["years_in_business", c.years_in_business ?? ""],

    ["branch", c.branch ?? ""],
  ];

  for (const [k, v] of entries) append(fd, k, v);

  if (isFile(c.profile_image)) append(fd, "profile_image", c.profile_image);
  if (c.remove_profile_image) append(fd, "remove_profile_image", true);

  return fd;
}

function governmentIDToFormData(p: GovernmentIDMultipartPayload): FormData {
  const fd = new FormData();
  append(fd, "client", p.client);
  append(fd, "id_type", p.id_type);
  append(fd, "id_number", p.id_number);
  append(fd, "is_primary", p.is_primary ?? false);

  if (p.photo) append(fd, "photo", p.photo);
  if (p.signature) append(fd, "signature", p.signature);

  if (p.remove_photo) append(fd, "remove_photo", true);
  if (p.remove_signature) append(fd, "remove_signature", true);

  return fd;
}

/* =====================
 *  CLIENT API
 * ===================== */

export async function listClients<T = ClientDTO>(
  params: {
    page?: number;
    page_size?: number;
    limit?: number;
    search?: string;
    ordering?: string;
    branch?: string;
    client_type?: string;
    risk_level?: string;
    is_active?: boolean;
    gender?: string;
    region?: string;
    district?: string;
    is_blacklisted?: boolean;
    employment_type?: string;
  } = {},
) {
  const res = await api.get(`/api/v1/clients/${toQuery(params)}`);
  return res.data as Paginated<T>;
}

export async function getClient<T = ClientDTO>(id: string) {
  const res = await api.get(`/api/v1/clients/${id}/`);
  return res.data as T;
}

export async function createClient(body: ClientCreate) {
  const needsForm = isFile(body.profile_image) || Boolean(body.remove_profile_image);
  const payload = needsForm ? clientToFormData(body) : body;

  const res = await api.post(`/api/v1/clients/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined,
  );

  return res.data as ClientDTO;
}

export async function updateClient(id: string, body: ClientCreate) {
  const needsForm = isFile(body.profile_image) || Boolean(body.remove_profile_image);
  const payload = needsForm ? clientToFormData(body) : body;

  const res = await api.put(`/api/v1/clients/${id}/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined,
  );

  return res.data as ClientDTO;
}

export async function patchClient(id: string, body: Partial<ClientCreate>) {
  const needsForm = isFile(body.profile_image) || Boolean(body.remove_profile_image);
  const payload = needsForm ? clientToFormData(body as ClientCreate) : body;

  const res = await api.patch(`/api/v1/clients/${id}/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined,
  );

  return res.data as ClientDTO;
}

export async function deleteClient(id: string) {
  await api.delete(`/api/v1/clients/${id}/`);
}

/**
 * IMPORTANT:
 * Backend /clients/{id}/upsert-kyc/ ni TEXT ONLY:
 * - kyc_profile (text)
 * - government_ids (text: id_type, id_number, is_primary)
 * Picha/signature: tumia GovernmentID endpoints hapa chini.
 */
export async function upsertClientKYC(id: string, payload: ClientKYCUpsert) {
  const res = await api.patch(`/api/v1/clients/${id}/upsert-kyc/`, payload);
  return res.data as unknown;
}

/* =====================
 *  GOVERNMENT ID API (multipart)
 * ===================== */

export async function listGovernmentIDs(
  params: { client?: string; id_type?: string; is_primary?: boolean } = {},
) {
  const res = await api.get(`/api/v1/government-ids/${toQuery(params)}`);
  const data = res.data as Paginated<GovernmentIDDTO> | GovernmentIDDTO[];

  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

export async function createGovernmentID(payload: GovernmentIDMultipartPayload) {
  const res = await api.post(
    `/api/v1/government-ids/`,
    governmentIDToFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res.data as GovernmentIDDTO;
}

export async function updateGovernmentID(id: string, payload: GovernmentIDUpdatePayload) {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => append(fd, k, v as unknown));
  const res = await api.patch(`/api/v1/government-ids/${id}/`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data as GovernmentIDDTO;
}

export async function deleteGovernmentID(id: string) {
  await api.delete(`/api/v1/government-ids/${id}/`);
}

/* =====================
 *  CLIENT FORM CONFIG API
 * ===================== */

export async function getClientFormFieldsConfig() {
  const res = await api.get("/api/v1/client-form-config/");
  return res.data as ClientFormFieldsConfigDTO;
}

/**
 * Save config in a backward-compatible way:
 * - some backends expect { fields: {...} }
 * - some expect { fields_config: {...} }
 */
export async function updateClientFormFieldsConfig(fields: Record<string, FieldMode>) {
  const res = await api.patch("/api/v1/client-form-config/", {
    fields,
    fields_config: fields,
  });
  return res.data as ClientFormFieldsConfigDTO;
}
