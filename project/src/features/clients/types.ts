import type { BaseEntity, UUID, Paginated } from '../../types/common';
import type { ClientType, Gender, RiskLevel } from '../../types/enums';

export interface ClientDTO extends BaseEntity {
  client_type: ClientType;
  first_name?: string;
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
}

export interface ClientCreate {
  client_type: ClientType;
  first_name?: string;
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
}

export type ClientUpdate = Partial<ClientCreate>;
export type ClientPage = Paginated<ClientDTO>;
