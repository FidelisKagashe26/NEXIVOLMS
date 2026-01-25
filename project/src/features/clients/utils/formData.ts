import type { ClientCreatePayload } from "../types";

function isFile(x: unknown): x is File {
  return typeof File !== "undefined" && x instanceof File;
}

function appendScalar(fd: FormData, key: string, v: unknown) {
  if (v === undefined || v === null) return;

  if (typeof v === "boolean") {
    fd.append(key, v ? "true" : "false");
    return;
  }

  fd.append(key, String(v));
}

// hii ni kwa fields ambazo backend inaweza kukataa zikiwa ""
function appendOptional(fd: FormData, key: string, v: unknown) {
  if (v === undefined || v === null) return;
  const s = String(v).trim();
  if (!s) return;
  fd.append(key, s);
}

// Frontend form state ni superset ya payload (inaweza kuwa na profile_image File)
export type ClientFormState = ClientCreatePayload & {
  profile_image?: File | null;
};

type ClientKycUpsertLike = {
  kyc_profile?: Record<string, unknown>;
  government_ids?: Array<{ id_type: string; id_number: string; is_primary?: boolean }>;
};

export function clientToFormData(payload: ClientFormState): FormData {
  const fd = new FormData();

  appendScalar(fd, "client_type", payload.client_type);

  appendScalar(fd, "first_name", payload.first_name ?? "");
  appendScalar(fd, "second_name", payload.second_name ?? "");
  appendScalar(fd, "last_name", payload.last_name ?? "");
  appendScalar(fd, "business_name", payload.business_name ?? "");
  appendOptional(fd, "gender", payload.gender ?? "");

  appendScalar(fd, "phone", payload.phone);
  appendScalar(fd, "email", payload.email ?? "");
  appendScalar(fd, "alt_phone", payload.alt_phone ?? "");
  appendScalar(fd, "whatsapp_phone", payload.whatsapp_phone ?? "");
  appendOptional(fd, "branch", payload.branch ?? "");

  appendScalar(fd, "nida_id", payload.nida_id ?? "");
  appendScalar(fd, "tin", payload.tin ?? "");
  appendOptional(fd, "date_of_birth", payload.date_of_birth ?? "");

  appendScalar(fd, "address_line1", payload.address_line1 ?? "");
  appendScalar(fd, "ward", payload.ward ?? "");
  appendScalar(fd, "district", payload.district ?? "");
  appendScalar(fd, "region", payload.region ?? "");
  appendScalar(fd, "country", payload.country ?? "");

  appendOptional(fd, "marital_status", payload.marital_status ?? "");
  appendScalar(fd, "dependants_count", payload.dependants_count ?? 0);
  appendScalar(fd, "household_size", payload.household_size ?? 0);
  appendScalar(fd, "is_home_owned", payload.is_home_owned ?? false);

  appendScalar(fd, "emergency_contact_name", payload.emergency_contact_name ?? "");
  appendScalar(fd, "emergency_contact_phone", payload.emergency_contact_phone ?? "");
  appendScalar(fd, "emergency_contact_relationship", payload.emergency_contact_relationship ?? "");

  // numbers ambazo mara nyingi backend hukataa zikiwa ""
  appendOptional(fd, "monthly_income", payload.monthly_income ?? "");
  appendOptional(fd, "monthly_expenses", payload.monthly_expenses ?? "");

  appendOptional(fd, "employment_type", payload.employment_type ?? "");
  appendScalar(fd, "employer_name", payload.employer_name ?? "");
  appendScalar(fd, "job_title", payload.job_title ?? "");
  appendOptional(fd, "employment_duration_months", payload.employment_duration_months ?? "");

  appendScalar(fd, "business_type", payload.business_type ?? "");
  appendScalar(fd, "business_location_description", payload.business_location_description ?? "");
  appendOptional(fd, "years_in_business", payload.years_in_business ?? "");

  appendScalar(fd, "risk_level", payload.risk_level);
  appendScalar(fd, "risk_reason", payload.risk_reason ?? "");
  appendScalar(fd, "is_active", payload.is_active ?? true);
  appendScalar(fd, "is_blacklisted", payload.is_blacklisted ?? false);

  // datetime -> usitume ikiwa empty
  if (payload.is_blacklisted) {
    appendOptional(fd, "blacklisted_at", payload.blacklisted_at ?? "");
    appendScalar(fd, "blacklisted_reason", payload.blacklisted_reason ?? "");
  } else {
    appendScalar(fd, "blacklisted_reason", payload.blacklisted_reason ?? "");
  }

  appendScalar(fd, "notes", payload.notes ?? "");

  // HAPA tumeondoa kabisa remove_profile_image (usiitume)
  // appendScalar(fd, "remove_profile_image", ... )  <-- DO NOT

  if (isFile(payload.profile_image)) {
    fd.append("profile_image", payload.profile_image);
  }

  return fd;
}

export function toTextOnlyKyc(payload: ClientKycUpsertLike): ClientKycUpsertLike {
  return {
    kyc_profile: payload.kyc_profile ?? {},
    government_ids: (payload.government_ids ?? []).map((g) => ({
      id_type: String(g.id_type),
      id_number: String(g.id_number ?? ""),
      is_primary: !!g.is_primary,
    })),
  };
}
