// clients/types.ts
export type UUID = string;

export type ClientType = "PERSON" | "BUSINESS";
export type Gender = "M" | "F" | "O";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type MaritalStatus =
  | "SINGLE"
  | "MARRIED"
  | "DIVORCED"
  | "WIDOWED"
  | "OTHER";

export type EmploymentType =
  | "EMPLOYED"
  | "SELF_EMPLOYED"
  | "UNEMPLOYED"
  | "STUDENT"
  | "RETIRED";

export type GovernmentIDType = "NIDA" | "PASSPORT" | "DRIVING_LICENSE" | "VOTER_ID";

export type EducationLevel =
  | "NONE"
  | "PRIMARY"
  | "SECONDARY"
  | "VOCATIONAL"
  | "DIPLOMA"
  | "BACHELOR"
  | "MASTERS"
  | "PHD";

export interface BaseEntity {
  id: UUID;
  created_at?: string;
  updated_at?: string;
}

/* =========================
 * KYC
 * ========================= */

export interface KYCProfilePayload {
  bank_name?: string;
  account_name?: string;
  account_number?: string;

  post_code?: string;
  postal_address?: string;

  education_level?: EducationLevel | "" | null;
  occupation?: string;

  source_of_funds?: string;
  expected_monthly_turnover?: string | null; // decimal string
  is_pep?: boolean;
  aml_notes?: string;
}

export interface GovernmentIDDTO extends BaseEntity {
  // Backend read serializer yako inaweza isi-return client; tumeifanya optional ili isi-break.
  client?: UUID;

  id_type: GovernmentIDType;
  id_number: string;
  is_primary: boolean;

  is_verified?: boolean;
  verified_at?: string | null;

  photo_url?: string | null;
  signature_url?: string | null;
}

export interface GovernmentIDCreatePayload {
  client: UUID;
  id_type: GovernmentIDType;
  id_number: string;
  is_primary?: boolean;

  photo?: File | null;
  signature?: File | null;
}

/**
 * PATCH /government-ids/{id}/ (multipart)
 * remove_* flags zinatumika kwenye update serializer yako (update()).
 */
export type GovernmentIDUpdatePayload = Partial<{
  is_primary: boolean;

  photo: File | null;
  signature: File | null;

  remove_photo: boolean;
  remove_signature: boolean;
}>;

export interface GovernmentIDTextPayload {
  id_type: GovernmentIDType;
  id_number: string;
  is_primary?: boolean;
}

export interface ClientKYCUpsertPayload {
  kyc_profile?: KYCProfilePayload;
  government_ids?: GovernmentIDTextPayload[];
}

/* =========================
 * Client DTO
 * ========================= */

export interface ClientDTO extends BaseEntity {
  client_type: ClientType;

  first_name: string;
  second_name: string;
  last_name: string;
  business_name: string;

  gender: Gender | "" | null;

  phone: string | null;
  alt_phone: string | null;
  whatsapp_phone: string | null;

  email: string;

  nida_id: string;
  tin: string;

  date_of_birth: string | null; // date

  monthly_income: string | null; // decimal string
  monthly_expenses: string | null; // decimal string

  address_line1: string;
  ward: string;
  district: string;
  region: string;
  country: string;

  risk_level: RiskLevel;
  risk_reason: string;

  is_blacklisted: boolean;
  blacklisted_at: string | null; // datetime
  blacklisted_reason: string;

  is_active: boolean;
  notes: string;

  marital_status: MaritalStatus | "" | null;
  dependants_count: number;
  household_size: number;
  is_home_owned: boolean;

  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_relationship: string;

  employment_type: EmploymentType | "" | null;
  employer_name: string;
  job_title: string;
  employment_duration_months: number | null;

  business_type: string;
  business_location_description: string;
  years_in_business: number | null;

  branch: UUID | null;

  // DRF usually returns this on serializer method field
  profile_image_url?: string | null;

  // Present only on ClientDetail endpoint (retrieve)
  kyc_profile?: KYCProfilePayload | null;
  government_ids?: GovernmentIDDTO[];
}

/**
 * Create/Update payload for /clients/
 * - profile_image supports File upload (multipart)
 * - "nullable" fields should be sent as null in JSON if clearing
 */
export interface ClientCreatePayload {
  client_type: ClientType;

  first_name?: string;
  second_name?: string;
  last_name?: string;
  business_name?: string;

  gender?: Gender | "" | null;

  phone: string;
  alt_phone?: string | null;
  whatsapp_phone?: string | null;

  email?: string;

  nida_id?: string;
  tin?: string;

  date_of_birth?: string | null;

  monthly_income?: string | null;
  monthly_expenses?: string | null;

  address_line1?: string;
  ward?: string;
  district?: string;
  region?: string;
  country?: string;

  risk_level: RiskLevel;
  risk_reason?: string;

  is_blacklisted?: boolean;
  blacklisted_at?: string | null;
  blacklisted_reason?: string;

  is_active: boolean;
  notes?: string;

  marital_status?: MaritalStatus | "" | null;
  dependants_count?: number;
  household_size?: number;
  is_home_owned?: boolean;

  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;

  employment_type?: EmploymentType | "" | null;
  employer_name?: string;
  job_title?: string;
  employment_duration_months?: number | null;

  business_type?: string;
  business_location_description?: string;
  years_in_business?: number | null;

  branch: UUID | null;

  profile_image?: File | null;
}

export type ClientUpdatePayload = Partial<ClientCreatePayload>;

/* =========================
 * Client Applications (workflow)
 * ========================= */

export type ApplicationStatus =
  | "DRAFT"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "APPROVED"
  | "REJECTED";

export interface ClientApplicationBase extends BaseEntity {
  reference: string;
  status: ApplicationStatus;
  current_step: number;
  final_client?: UUID | null;
}

export type ClientApplicationPartARequest = {
  client_type: ClientType;

  first_name?: string;
  second_name?: string;
  last_name?: string;
  business_name?: string;

  gender?: Gender | "" | null;

  phone?: string | null;
  alt_phone?: string | null;
  whatsapp_phone?: string | null;

  email?: string;

  nida_id?: string;
  tin?: string;

  date_of_birth?: string | null;

  address_line1?: string;
  ward?: string;
  district?: string;
  region?: string;
  country?: string;

  branch?: UUID | null;

  profile_image?: File | null;
  remove_profile_image?: boolean;
};

export type ClientApplicationPartAResponse = Omit<
  ClientApplicationPartARequest,
  "profile_image" | "remove_profile_image"
> &
  ClientApplicationBase & {
    profile_image_url?: string | null;
    profile_image_document_id?: string | null;
  };

export type ClientApplicationPartBRequest = {
  marital_status?: MaritalStatus | "" | null;
  dependants_count?: number;
  household_size?: number;
  is_home_owned?: boolean;

  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
};

export type ClientApplicationPartCRequest = {
  employment_type?: EmploymentType | "" | null;
  employer_name?: string;
  job_title?: string;
  employment_duration_months?: number | null;

  business_type?: string;
  business_location_description?: string;
  years_in_business?: number | null;

  monthly_income?: string | null;
  monthly_expenses?: string | null;
};

export type ClientApplicationPartDRequest = {
  kyc_bank_name?: string;
  kyc_account_name?: string;
  kyc_account_number?: string;
  kyc_post_code?: string;
  kyc_postal_address?: string;
  kyc_education_level?: EducationLevel | "" | null;
  kyc_occupation?: string;
  kyc_source_of_funds?: string;
  kyc_expected_monthly_turnover?: string | null;
  kyc_is_pep?: boolean;
  kyc_aml_notes?: string;

  risk_level?: RiskLevel;
  risk_reason?: string;
  notes?: string;
  is_blacklisted?: boolean;
  blacklisted_reason?: string;

  nida_snapshot?: Record<string, unknown> | null;
};

export interface ClientApplicationDetailDTO
  extends ClientApplicationBase,
    ClientApplicationPartAResponse,
    ClientApplicationPartBRequest,
    ClientApplicationPartCRequest,
    ClientApplicationPartDRequest {
  created_by?: UUID | null;
  tenant?: UUID | null;
  branch?: UUID | null;
  created_at?: string;
  updated_at?: string;
  guarantors?: GuarantorDTO[];
  collaterals?: unknown[];
  beneficial_owners?: unknown[];
}

/* =========================
 * Guarantors (application)
 * ========================= */

export type GuarantorType = "PERSON" | "BUSINESS";

export interface GuarantorDTO extends BaseEntity {
  application: UUID;
  guarantor_type: GuarantorType;
  full_name: string;
  nida_id: string;
  phone: string;
  alt_phone: string;
  email: string;
  relationship_to_client: string;
  address_line1: string;
  ward: string;
  district: string;
  region: string;
  country: string;
  occupation: string;
  notes: string;
}

export type GuarantorPayload = Partial<Omit<GuarantorDTO, "id" | "created_at" | "updated_at">> & {
  application: UUID;
  guarantor_type?: GuarantorType;
  full_name: string;
  phone: string;
};

/* =========================
 * Tenant client form config
 * ========================= */

export type ClientFieldMode = "ON" | "OPTIONAL" | "OFF" | "HIDDEN";
export type ClientFieldPolicy = { enabled: boolean; required?: boolean };

export interface ClientFormFieldsConfigDTO {
  id?: UUID;
  fields_config: Record<string, ClientFieldMode | ClientFieldPolicy>;
}

/* =========================
 * Pagination
 * ========================= */

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

/* =========================
 * List params
 * ========================= */

export type ClientListParams = {
  page?: number;
  page_size?: number;
  limit?: number;
  search?: string;
  ordering?: string;

  branch?: string;
  client_type?: ClientType | string;
  risk_level?: RiskLevel | string;
  is_active?: boolean;
  gender?: Gender | string;
  region?: string;
  district?: string;
  is_blacklisted?: boolean;
  employment_type?: EmploymentType | string;
};

export type GovernmentIDListParams = {
  client?: string;
  id_type?: string;
  is_primary?: boolean;
};

/* =========================
 * Completion helper (optional)
 * ========================= */

export const CLIENT_COMPLETION_FIELDS: (keyof ClientDTO)[] = [
  "client_type",
  "first_name",
  "last_name",
  "business_name",
  "phone",
  "nida_id",
  "date_of_birth",
  "address_line1",
  "ward",
  "district",
  "region",
  "country",
  "marital_status",
  "employment_type",
  "monthly_income",
  "monthly_expenses",
  "branch",
];

function isFilled(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

export function computeClientCompletion(client: ClientDTO): number {
  const total = CLIENT_COMPLETION_FIELDS.length;
  if (!total) return 0;
  const filled = CLIENT_COMPLETION_FIELDS.filter((key) => isFilled(client[key])).length;
  return Math.round((filled / total) * 100);
}
