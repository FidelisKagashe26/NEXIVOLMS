// src/features/clients/types.ts
import type { BaseEntity, UUID, Paginated } from '../../types/common';
import type { ClientType, Gender, RiskLevel } from '../../types/enums';

export interface ClientDTO extends BaseEntity {
  client_type: ClientType;
  first_name?: string;
  second_name?: string;            
  last_name?: string;
  business_name?: string;
  gender?: Gender | null;
  profile_image_url?: string | null;  
  phone: string;
  email?: string;
  nida_id?: string;
  tin?: string;
  date_of_birth?: string | null;
  monthly_income?: string | null;
  address_line1?: string;
  ward?: string;
  district?: string;
  region?: string;
  country?: string;
  risk_level: RiskLevel;
  is_active: boolean;
  notes?: string;
  branch?: UUID | null;
}

export interface ClientCreate {
  client_type: ClientType;
  first_name?: string;
  second_name?: string;              
  last_name?: string;
  business_name?: string;
  gender?: Gender | null;
  phone: string;
  email?: string;
  nida_id?: string;
  tin?: string;
  date_of_birth?: string | null;
  monthly_income?: string | null;
  address_line1?: string;
  ward?: string;
  district?: string;
  region?: string;
  country?: string;
  risk_level: RiskLevel;
  is_active: boolean;
  notes?: string;
  branch?: UUID | null;

  // Local-only (multipart)
  profile_image?: File | null;       
  remove_profile_image?: boolean;    
}

export type ClientUpdate = Partial<ClientCreate>;
export type ClientPage = Paginated<ClientDTO>;

/** ---- KYC payloads ---- */
export type KYCProfilePayload = {
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  post_code?: string;
  postal_address?: string;
  education_level?: string;
  occupation?: string;
};
export type GovernmentIDPayload = {
  id_type: 'NIDA' | 'PASSPORT' | 'DRIVING_LICENSE' | 'VOTER_ID';
  id_number: string;
  is_primary?: boolean;
  photo?: File | null;
  signature?: File | null;
};

export type ClientKYCUpsert = {
  kyc_profile?: KYCProfilePayload;
  government_ids?: GovernmentIDPayload[];
};
