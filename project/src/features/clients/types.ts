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

export interface BaseEntity {
  id: UUID;
  created_at?: string;
  updated_at?: string;
}

/** Backend choices: ("NIDA","PASSPORT","DRIVING_LICENSE","VOTER_ID") */
export type GovernmentIDType =
  | "NIDA"
  | "PASSPORT"
  | "DRIVING_LICENSE"
  | "VOTER_ID";

/** Education level choices (backend EDUCATION_LEVEL_CHOICES) */
export type EducationLevel =
  | "NONE"
  | "PRIMARY"
  | "SECONDARY"
  | "VOCATIONAL"
  | "DIPLOMA"
  | "BACHELOR"
  | "MASTERS"
  | "PHD";

export interface KYCProfilePayload {
  bank_name?: string;
  account_name?: string;
  account_number?: string;

  post_code?: string;
  postal_address?: string;

  education_level?: EducationLevel;
  occupation?: string;

  // Enhanced KYC (backend supports)
  source_of_funds?: string;
  expected_monthly_turnover?: string | null; // Decimal => tuma string au null
  is_pep?: boolean;
  aml_notes?: string;
}

/** Read DTO (list/retrieve) */
export interface GovernmentIDDTO extends BaseEntity {
  client: UUID;
  id_type: GovernmentIDType;
  id_number: string;
  is_primary: boolean;

  is_verified?: boolean;
  verified_at?: string | null;
  verified_payload?: Record<string, unknown> | null;

  photo_url?: string | null;
  signature_url?: string | null;
}

/** Text-only payload (for /clients/{id}/upsert-kyc/) */
export interface GovernmentIDTextPayload {
  id_type: GovernmentIDType;
  id_number: string;
  is_primary?: boolean;
}

/** Multipart payload (for /government-ids/ create/update) */
export interface GovernmentIDMultipartPayload extends GovernmentIDTextPayload {
  client: UUID;
  photo?: File | null;
  signature?: File | null;
  remove_photo?: boolean;
  remove_signature?: boolean;
}

/** Update payload for PATCH /government-ids/{id}/ */
export type GovernmentIDUpdatePayload = Partial<
  Pick<
    GovernmentIDMultipartPayload,
    "photo" | "signature" | "remove_photo" | "remove_signature" | "is_primary"
  >
>;

/** Shape ya client kama inavyorudi kutoka backend (DTO) */
export interface ClientDTO extends BaseEntity {
  client_type: ClientType;

  first_name: string;
  second_name: string;
  last_name: string;
  business_name: string;

  gender: Gender | "" | null;

  phone: string;
  alt_phone: string;
  whatsapp_phone: string;
  email: string;

  nida_id: string;
  tin: string;

  date_of_birth: string | null;

  monthly_income: string | null;
  monthly_expenses: string | null;

  address_line1: string;
  ward: string;
  district: string;
  region: string;
  country: string;

  risk_level: RiskLevel;
  risk_reason: string;
  is_blacklisted: boolean;
  blacklisted_at: string | null;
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

  profile_image_url?: string | null;

  // Optional (in ClientDetailSerializer)
  kyc_profile?: KYCProfilePayload | null;
  government_ids?: GovernmentIDDTO[];
}

/** Shape ya data tunayotuma ku-create/update client */
export interface ClientCreate {
  client_type: ClientType;

  first_name?: string;
  second_name?: string;
  last_name?: string;
  business_name?: string;

  gender?: Gender | "" | null;

  phone: string;
  alt_phone?: string;
  whatsapp_phone?: string;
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

  // File
  profile_image?: File | null;

  // Remove file flag (frontend); backend lazima i-support ku-clear image
  remove_profile_image?: boolean;
}

export type ClientUpdate = Partial<ClientCreate>;

export interface ClientKYCUpsert {
  kyc_profile?: KYCProfilePayload;
  /** TEXT ONLY kwa upsert-kyc */
  government_ids?: GovernmentIDTextPayload[];
}

// Client form fields config (per tenant)
export type ClientFieldMode = "ON" | "OPTIONAL" | "OFF" | "HIDDEN";
export type ClientFieldPolicy = { enabled: boolean; required?: boolean };

export interface ClientFormFieldsConfigDTO {
  id?: UUID;
  fields_config: Record<string, ClientFieldMode | ClientFieldPolicy>;
}

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

/* ==========================
 *  FRONTEND HELPERS (optional)
 * ========================== */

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

  const filled = CLIENT_COMPLETION_FIELDS.filter((key) => isFilled(client[key]))
    .length;

  return Math.round((filled / total) * 100);
}
