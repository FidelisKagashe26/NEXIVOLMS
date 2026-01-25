// clients/api.ts
import api from "../../lib/axios";
import type {
  ClientCreatePayload,
  ClientDTO,
  ClientKYCUpsertPayload,
  ClientApplicationPartARequest,
  ClientApplicationPartAResponse,
  ClientApplicationPartBRequest,
  ClientApplicationPartCRequest,
  ClientApplicationPartDRequest,
  ClientApplicationDetailDTO,
  GuarantorDTO,
  GuarantorPayload,
  GovernmentIDDTO,
  GovernmentIDCreatePayload,
  GovernmentIDUpdatePayload,
  Paginated,
  ClientFormFieldsConfigDTO,
  ClientListParams,
  GovernmentIDListParams,
} from "./types";

/* =========================
 * Query helpers
 * ========================= */

export function toQuery(params?: Record<string, unknown>): string {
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

/* =========================
 * Payload normalization
 * ========================= */

/**
 * Keys ambazo DB/serializer mara nyingi ni nullable, na UI inaweza kutoa "".
 * Kwa JSON tunabadilisha "" => null ili DRF ipokee clean.
 */
const JSON_EMPTY_TO_NULL_KEYS = new Set<string>([
  "phone",
  "alt_phone",
  "whatsapp_phone",
  "date_of_birth",
  "monthly_income",
  "monthly_expenses",
  "blacklisted_at",
  "employment_duration_months",
  "years_in_business",
  "branch",
]);

function sanitizeClientJsonPayload<T extends Partial<ClientCreatePayload>>(body: T): T {
  const out: Record<string, unknown> = { ...(body as Record<string, unknown>) };

  // Trim phone-like strings (optional)
  for (const k of ["phone", "alt_phone", "whatsapp_phone"]) {
    if (typeof out[k] === "string") out[k] = (out[k] as string).trim();
    if (out[k] === "") out[k] = null;
  }

  // "" -> null for known nullable keys
  for (const k of JSON_EMPTY_TO_NULL_KEYS) {
    if (out[k] === "") out[k] = null;
  }

  // profile_image: in JSON, only send if it is NOT a File (we never want File inside JSON)
  // If it exists and is File -> delete it, because we'll switch to multipart.
  if ("profile_image" in out && isFile(out.profile_image)) {
    // handled by multipart path, not JSON
    delete out.profile_image;
  }

  return out as T;
}

/**
 * Determine if we must use multipart.
 */
function clientNeedsMultipart(body: Partial<ClientCreatePayload>): boolean {
  return isFile(body.profile_image);
}

/**
 * Build FormData for FULL create/update.
 * Note: For non-string nullable fields (date/decimal/int), we SKIP if null/undefined to avoid DRF parse errors.
 */
function clientToFormDataFull(c: ClientCreatePayload): FormData {
  const fd = new FormData();

  // Required-ish
  append(fd, "client_type", c.client_type);
  append(fd, "phone", c.phone);
  append(fd, "risk_level", c.risk_level);
  append(fd, "is_active", c.is_active);

  // Names / business
  append(fd, "first_name", c.first_name ?? "");
  append(fd, "second_name", c.second_name ?? "");
  append(fd, "last_name", c.last_name ?? "");
  append(fd, "business_name", c.business_name ?? "");
  append(fd, "gender", c.gender ?? "");

  // Contacts
  append(fd, "alt_phone", c.alt_phone ?? "");
  append(fd, "whatsapp_phone", c.whatsapp_phone ?? "");
  // Email: avoid sending empty string (EmailField inaweza kukataa "")
  if (c.email && String(c.email).trim()) append(fd, "email", c.email);

  // IDs
  append(fd, "nida_id", c.nida_id ?? "");
  append(fd, "tin", c.tin ?? "");

  // Nullable date/decimals -> only if present (not null/"")
  if (c.date_of_birth) append(fd, "date_of_birth", c.date_of_birth);
  if (c.monthly_income) append(fd, "monthly_income", c.monthly_income);
  if (c.monthly_expenses) append(fd, "monthly_expenses", c.monthly_expenses);

  // Address
  append(fd, "address_line1", c.address_line1 ?? "");
  append(fd, "ward", c.ward ?? "");
  append(fd, "district", c.district ?? "");
  append(fd, "region", c.region ?? "");
  append(fd, "country", c.country ?? "Tanzania");

  // Risk
  append(fd, "risk_reason", c.risk_reason ?? "");
  append(fd, "is_blacklisted", c.is_blacklisted ?? false);
  if (c.blacklisted_at) append(fd, "blacklisted_at", c.blacklisted_at);
  append(fd, "blacklisted_reason", c.blacklisted_reason ?? "");
  append(fd, "notes", c.notes ?? "");

  // Household
  append(fd, "marital_status", c.marital_status ?? "");
  append(fd, "dependants_count", c.dependants_count ?? 0);
  append(fd, "household_size", c.household_size ?? 0);
  append(fd, "is_home_owned", c.is_home_owned ?? false);

  append(fd, "emergency_contact_name", c.emergency_contact_name ?? "");
  append(fd, "emergency_contact_phone", c.emergency_contact_phone ?? "");
  append(fd, "emergency_contact_relationship", c.emergency_contact_relationship ?? "");

  // Employment / business
  append(fd, "employment_type", c.employment_type ?? "");
  append(fd, "employer_name", c.employer_name ?? "");
  append(fd, "job_title", c.job_title ?? "");
  if (c.employment_duration_months !== null && c.employment_duration_months !== undefined) {
    append(fd, "employment_duration_months", c.employment_duration_months);
  }

  append(fd, "business_type", c.business_type ?? "");
  append(fd, "business_location_description", c.business_location_description ?? "");
  if (c.years_in_business !== null && c.years_in_business !== undefined) {
    append(fd, "years_in_business", c.years_in_business);
  }

  // Nullable uuid
  if (c.branch) append(fd, "branch", c.branch);

  // Profile image
  if (isFile(c.profile_image)) append(fd, "profile_image", c.profile_image);

  return fd;
}

/**
 * Build FormData for PATCH:
 * - send ONLY provided keys
 * - for nullable string fields (phone/alt/whatsapp) allow "" (backend _clean_nullable_str will make it null)
 * - for non-string nullable fields (date/decimal/int/uuid): if "" skip; if null skip (use JSON patch instead)
 */
function clientToFormDataPatch(body: Partial<ClientCreatePayload>): FormData {
  const fd = new FormData();
  const b: Record<string, unknown> = { ...(body as Record<string, unknown>) };

  // profile_image only if File
  if ("profile_image" in b && !isFile(b.profile_image)) delete b.profile_image;

  for (const [k, v] of Object.entries(b)) {
    // Skip empty string for non-string nullable fields to avoid parse errors
    if (
      (k === "date_of_birth" ||
        k === "monthly_income" ||
        k === "monthly_expenses" ||
        k === "blacklisted_at" ||
        k === "employment_duration_months" ||
        k === "years_in_business" ||
        k === "branch") &&
      v === ""
    ) {
      continue;
    }

    // Skip null for non-string nullable fields in multipart (use JSON patch if you must clear them)
    if (
      (k === "date_of_birth" ||
        k === "monthly_income" ||
        k === "monthly_expenses" ||
        k === "blacklisted_at" ||
        k === "employment_duration_months" ||
        k === "years_in_business" ||
        k === "branch") &&
      v === null
    ) {
      continue;
    }

    // Email: skip empty string
    if (k === "email" && (v === "" || v === null || v === undefined)) continue;

    append(fd, k, v);
  }

  return fd;
}

/* =====================
 * CLIENT APPLICATION HELPERS
 * ===================== */

const APPLICATION_PART_A_EMPTY_TO_NULL_KEYS = new Set<string>([
  "phone",
  "alt_phone",
  "whatsapp_phone",
  "date_of_birth",
  "branch",
]);

function sanitizeApplicationPartAJson<T extends ClientApplicationPartARequest>(body: T): T {
  const out: Record<string, unknown> = { ...(body as Record<string, unknown>) };

  for (const k of ["phone", "alt_phone", "whatsapp_phone"]) {
    if (typeof out[k] === "string") out[k] = (out[k] as string).trim();
    if (out[k] === "") out[k] = null;
  }

  for (const k of APPLICATION_PART_A_EMPTY_TO_NULL_KEYS) {
    if (out[k] === "") out[k] = null;
  }

  if ("profile_image" in out && isFile(out.profile_image)) {
    delete out.profile_image;
  }

  return out as T;
}

function applicationPartANeedsMultipart(body: ClientApplicationPartARequest): boolean {
  return isFile(body.profile_image);
}

function applicationPartAToFormData(c: ClientApplicationPartARequest): FormData {
  const fd = new FormData();

  append(fd, "client_type", c.client_type);
  append(fd, "gender", c.gender ?? "");
  if (c.branch) append(fd, "branch", c.branch);

  append(fd, "first_name", c.first_name ?? "");
  append(fd, "second_name", c.second_name ?? "");
  append(fd, "last_name", c.last_name ?? "");
  append(fd, "business_name", c.business_name ?? "");

  append(fd, "phone", c.phone ?? "");
  append(fd, "alt_phone", c.alt_phone ?? "");
  append(fd, "whatsapp_phone", c.whatsapp_phone ?? "");

  if (c.email && String(c.email).trim()) append(fd, "email", c.email);

  append(fd, "nida_id", c.nida_id ?? "");
  append(fd, "tin", c.tin ?? "");
  if (c.date_of_birth) append(fd, "date_of_birth", c.date_of_birth);

  append(fd, "address_line1", c.address_line1 ?? "");
  append(fd, "ward", c.ward ?? "");
  append(fd, "district", c.district ?? "");
  append(fd, "region", c.region ?? "");
  append(fd, "country", c.country ?? "Tanzania");

  if (c.remove_profile_image) append(fd, "remove_profile_image", true);
  if (isFile(c.profile_image)) append(fd, "profile_image", c.profile_image);

  return fd;
}

/* =====================
 * CLIENT API
 * ===================== */

export async function listClients<T = ClientDTO>(params: ClientListParams = {}) {
  const res = await api.get(`/api/v1/clients/${toQuery(params)}`);
  return res.data as Paginated<T>;
}

export async function getClient<T = ClientDTO>(id: string) {
  const res = await api.get(`/api/v1/clients/${id}/`);
  return res.data as T;
}

export async function createClient(body: ClientCreatePayload) {
  const cleanedJson = sanitizeClientJsonPayload(body);

  const needsForm = clientNeedsMultipart(body);
  const payload = needsForm ? clientToFormDataFull(body) : cleanedJson;

  const res = await api.post(`/api/v1/clients/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined);

  return res.data as ClientDTO;
}

export async function updateClient(id: string, body: ClientCreatePayload) {
  const cleanedJson = sanitizeClientJsonPayload(body);

  const needsForm = clientNeedsMultipart(body);
  const payload = needsForm ? clientToFormDataFull(body) : cleanedJson;

  const res = await api.put(`/api/v1/clients/${id}/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined);

  return res.data as ClientDTO;
}

export async function patchClient(id: string, body: Partial<ClientCreatePayload>) {
  const cleanedJson = sanitizeClientJsonPayload(body);

  const needsForm = clientNeedsMultipart(body);
  const payload = needsForm ? clientToFormDataPatch(body) : cleanedJson;

  const res = await api.patch(`/api/v1/clients/${id}/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined);

  return res.data as ClientDTO;
}

export async function deleteClient(id: string) {
  await api.delete(`/api/v1/clients/${id}/`);
}

/**
 * Backend /clients/{id}/upsert-kyc/ ni TEXT ONLY
 */
export async function upsertClientKYC(id: string, payload: ClientKYCUpsertPayload) {
  const res = await api.patch(`/api/v1/clients/${id}/upsert-kyc/`, payload);
  return res.data as unknown;
}

/* =====================
 * GOVERNMENT ID API (multipart)
 * ===================== */

function governmentIDToFormDataCreate(p: GovernmentIDCreatePayload): FormData {
  const fd = new FormData();
  append(fd, "client", p.client);
  append(fd, "id_type", p.id_type);
  append(fd, "id_number", p.id_number);
  append(fd, "is_primary", p.is_primary ?? false);

  if (p.photo) append(fd, "photo", p.photo);
  if (p.signature) append(fd, "signature", p.signature);

  // IMPORTANT: remove_* flags should NOT be sent on create (serializer create haijapop flags)
  return fd;
}

function governmentIDToFormDataUpdate(p: GovernmentIDUpdatePayload): FormData {
  const fd = new FormData();
  Object.entries(p).forEach(([k, v]) => append(fd, k, v));
  return fd;
}

export async function listGovernmentIDs(params: GovernmentIDListParams = {}) {
  const res = await api.get(`/api/v1/government-ids/${toQuery(params)}`);
  const data = res.data as Paginated<GovernmentIDDTO> | GovernmentIDDTO[];
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

export async function getGovernmentID(id: string) {
  const res = await api.get(`/api/v1/government-ids/${id}/`);
  return res.data as GovernmentIDDTO;
}

export async function createGovernmentID(payload: GovernmentIDCreatePayload) {
  const res = await api.post(
    `/api/v1/government-ids/`,
    governmentIDToFormDataCreate(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res.data as GovernmentIDDTO;
}

export async function patchGovernmentID(id: string, payload: GovernmentIDUpdatePayload) {
  const res = await api.patch(
    `/api/v1/government-ids/${id}/`,
    governmentIDToFormDataUpdate(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res.data as GovernmentIDDTO;
}

export async function deleteGovernmentID(id: string) {
  await api.delete(`/api/v1/government-ids/${id}/`);
}

/* =====================
 * CLIENT FORM CONFIG API
 * ===================== */

export async function getClientFormFieldsConfig() {
  const res = await api.get("/api/v1/client-form-config/");
  return res.data as ClientFormFieldsConfigDTO;
}

export async function updateClientFormFieldsConfig(
  fields_config: ClientFormFieldsConfigDTO["fields_config"],
) {
  const res = await api.patch("/api/v1/client-form-config/", { fields_config });
  return res.data as ClientFormFieldsConfigDTO;
}

/* =====================
 * CLIENT APPLICATION API
 * ===================== */

export async function createClientApplicationPartA(body: ClientApplicationPartARequest) {
  const cleanedJson = sanitizeApplicationPartAJson(body);

  const needsForm = applicationPartANeedsMultipart(body);
  const payload = needsForm ? applicationPartAToFormData(body) : cleanedJson;

  const res = await api.post(`/api/v1/client-applications/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined);

  return res.data as ClientApplicationPartAResponse;
}

export async function updateClientApplicationPartA(id: string, body: ClientApplicationPartARequest) {
  const cleanedJson = sanitizeApplicationPartAJson(body);

  const needsForm = applicationPartANeedsMultipart(body);
  const payload = needsForm ? applicationPartAToFormData(body) : cleanedJson;

  const res = await api.patch(`/api/v1/client-applications/${id}/part-a/`, payload, needsForm
    ? { headers: { "Content-Type": "multipart/form-data" } }
    : undefined);

  return res.data as ClientApplicationPartAResponse;
}

export async function updateClientApplicationPartB(id: string, body: ClientApplicationPartBRequest) {
  const res = await api.patch(`/api/v1/client-applications/${id}/part-b/`, body);
  return res.data as ClientApplicationPartBRequest;
}

export async function updateClientApplicationPartC(id: string, body: ClientApplicationPartCRequest) {
  const res = await api.patch(`/api/v1/client-applications/${id}/part-c/`, body);
  return res.data as ClientApplicationPartCRequest;
}

export async function updateClientApplicationPartD(id: string, body: ClientApplicationPartDRequest) {
  const res = await api.patch(`/api/v1/client-applications/${id}/part-d/`, body);
  return res.data as ClientApplicationPartDRequest;
}

export async function completeClientApplicationPartE(id: string) {
  const res = await api.post(`/api/v1/client-applications/${id}/part-e/`, {});
  return res.data as { ok?: boolean };
}

export async function getClientApplication(id: string) {
  const res = await api.get(`/api/v1/client-applications/${id}/`);
  return res.data as ClientApplicationDetailDTO;
}

export async function completeClientApplication(id: string) {
  const res = await api.post(`/api/v1/client-applications/${id}/complete/`, {});
  return res.data as ClientApplicationDetailDTO;
}

export async function approveClientApplication(id: string) {
  const res = await api.post(`/api/v1/client-applications/${id}/approve/`, {});
  return res.data as ClientDTO;
}

/* =====================
 * GUARANTORS API
 * ===================== */

export async function createGuarantor(payload: GuarantorPayload) {
  const res = await api.post(`/api/v1/guarantors/`, payload);
  return res.data as GuarantorDTO;
}

export async function updateGuarantor(id: string, payload: Partial<GuarantorPayload>) {
  const res = await api.patch(`/api/v1/guarantors/${id}/`, payload);
  return res.data as GuarantorDTO;
}

export async function deleteGuarantor(id: string) {
  await api.delete(`/api/v1/guarantors/${id}/`);
}
