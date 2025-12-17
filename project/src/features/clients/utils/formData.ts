import type { ClientCreate, ClientKYCUpsert } from "../types";

function isFile(x: unknown): x is File {
  return typeof File !== "undefined" && x instanceof File;
}

function appendScalar(fd: FormData, key: string, v: unknown) {
  if (v === undefined) return;
  if (v === null) {
    fd.append(key, "");
    return;
  }
  if (typeof v === "boolean") {
    fd.append(key, v ? "true" : "false");
    return;
  }
  fd.append(key, String(v));
}

/**
 * Client create/update payload -> FormData (supports profile_image + remove_profile_image)
 */
export function clientToFormData(payload: ClientCreate): FormData {
  const fd = new FormData();

  appendScalar(fd, "client_type", payload.client_type);
  appendScalar(fd, "first_name", payload.first_name ?? "");
  appendScalar(fd, "second_name", payload.second_name ?? "");
  appendScalar(fd, "last_name", payload.last_name ?? "");
  appendScalar(fd, "business_name", payload.business_name ?? "");
  appendScalar(fd, "gender", payload.gender ?? "");

  appendScalar(fd, "phone", payload.phone);
  appendScalar(fd, "email", payload.email ?? "");
  appendScalar(fd, "alt_phone", payload.alt_phone ?? "");
  appendScalar(fd, "whatsapp_phone", payload.whatsapp_phone ?? "");
  appendScalar(fd, "branch", payload.branch ?? "");

  appendScalar(fd, "nida_id", payload.nida_id ?? "");
  appendScalar(fd, "tin", payload.tin ?? "");
  appendScalar(fd, "date_of_birth", payload.date_of_birth ?? "");

  appendScalar(fd, "address_line1", payload.address_line1 ?? "");
  appendScalar(fd, "ward", payload.ward ?? "");
  appendScalar(fd, "district", payload.district ?? "");
  appendScalar(fd, "region", payload.region ?? "");
  appendScalar(fd, "country", payload.country ?? "");

  appendScalar(fd, "marital_status", payload.marital_status ?? "");
  appendScalar(fd, "dependants_count", payload.dependants_count ?? 0);
  appendScalar(fd, "household_size", payload.household_size ?? 0);
  appendScalar(fd, "is_home_owned", payload.is_home_owned ?? false);

  appendScalar(fd, "emergency_contact_name", payload.emergency_contact_name ?? "");
  appendScalar(fd, "emergency_contact_phone", payload.emergency_contact_phone ?? "");
  appendScalar(fd, "emergency_contact_relationship", payload.emergency_contact_relationship ?? "");

  appendScalar(fd, "monthly_income", payload.monthly_income ?? "");
  appendScalar(fd, "monthly_expenses", payload.monthly_expenses ?? "");
  appendScalar(fd, "employment_type", payload.employment_type ?? "");
  appendScalar(fd, "employer_name", payload.employer_name ?? "");
  appendScalar(fd, "job_title", payload.job_title ?? "");
  appendScalar(fd, "employment_duration_months", payload.employment_duration_months ?? "");

  appendScalar(fd, "business_type", payload.business_type ?? "");
  appendScalar(fd, "business_location_description", payload.business_location_description ?? "");
  appendScalar(fd, "years_in_business", payload.years_in_business ?? "");

  appendScalar(fd, "risk_level", payload.risk_level);
  appendScalar(fd, "risk_reason", payload.risk_reason ?? "");
  appendScalar(fd, "is_active", payload.is_active ?? true);
  appendScalar(fd, "is_blacklisted", payload.is_blacklisted ?? false);
  appendScalar(fd, "blacklisted_at", payload.blacklisted_at ?? "");
  appendScalar(fd, "blacklisted_reason", payload.blacklisted_reason ?? "");
  appendScalar(fd, "notes", payload.notes ?? "");

  // removal flag + file
  appendScalar(fd, "remove_profile_image", payload.remove_profile_image ?? false);

  if (isFile(payload.profile_image)) {
    fd.append("profile_image", payload.profile_image);
  }

  return fd;
}

/**
 * KYC upsert ni TEXT-ONLY (JSON).
 * Hii helper ni ya “kusafisha” payload kabla ya kutuma (optional).
 */
export function toTextOnlyKyc(payload: ClientKYCUpsert): ClientKYCUpsert {
  return {
    kyc_profile: payload.kyc_profile ?? {},
    government_ids: (payload.government_ids ?? []).map((g) => ({
      id_type: g.id_type,
      id_number: g.id_number,
      is_primary: g.is_primary,
    })),
  };
}
