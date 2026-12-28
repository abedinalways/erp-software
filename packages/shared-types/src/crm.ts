import type { CompanyStatus, TrimUom } from './enums';

export const SAMPLE_STATUSES = [
  'REQUESTED',
  'IN_DEVELOPMENT',
  'SUBMITTED',
  'APPROVED',
  'REVISION_NEEDED',
  'REJECTED',
] as const;
export type SampleStatus = (typeof SAMPLE_STATUSES)[number];

export interface CompanyContactRecord {
  id: string;
  companyId: string;
  name: string;
  designation: string | null;
  phone: string;
  email: string | null;
  isPrimary: boolean;
  createdAt: string;
}

export interface CompanyRecord {
  id: string;
  name: string;
  country: string;
  website: string | null;
  address: string | null;
  creditLimitUsd: number | null;
  status: CompanyStatus;
  marketingOfficerId: string | null;
  marketingOfficerName: string | null;
  primaryContact: CompanyContactRecord | null;
  contactsCount: number;
  samplesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyDetailRecord extends CompanyRecord {
  contacts: CompanyContactRecord[];
}

export interface CreateCompanyRequest {
  name: string;
  country?: string;
  website?: string | null;
  address?: string | null;
  creditLimitUsd?: number | null;
  marketingOfficerId?: string | null;
  primaryContact: {
    name: string;
    designation?: string | null;
    phone: string;
    email?: string | null;
  };
}

export interface UpdateCompanyRequest {
  name?: string;
  country?: string;
  website?: string | null;
  address?: string | null;
  creditLimitUsd?: number | null;
  status?: CompanyStatus;
  marketingOfficerId?: string | null;
}

export interface CreateCompanyContactRequest {
  name: string;
  designation?: string | null;
  phone: string;
  email?: string | null;
  isPrimary?: boolean;
}

export interface SampleRequestRecord {
  id: string;
  sampleNumber: string;
  companyId: string;
  companyName: string;
  contactId: string | null;
  contactName: string | null;
  itemCatalogueId: string | null;
  itemName: string;
  endBuyer: string | null;
  styleNumber: string | null;
  color: string | null;
  measurement: string | null;
  uom: TrimUom;
  quantity: number;
  materialCostUsd: number;
  overheadCostUsd: number;
  quotedRateUsd: number;
  marginPercent: number;
  status: SampleStatus;
  targetDate: string | null;
  remarks: string | null;
  requestedById: string;
  requestedByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSampleRequest {
  companyId: string;
  contactId?: string | null;
  itemCatalogueId?: string | null;
  itemName: string;
  endBuyer?: string | null;
  styleNumber?: string | null;
  color?: string | null;
  measurement?: string | null;
  uom: TrimUom;
  quantity: number;
  materialCostUsd?: number;
  overheadCostUsd?: number;
  quotedRateUsd?: number;
  targetDate?: string | null;
  remarks?: string | null;
}

export interface UpdateSampleRequest {
  contactId?: string | null;
  itemCatalogueId?: string | null;
  itemName?: string;
  endBuyer?: string | null;
  styleNumber?: string | null;
  color?: string | null;
  measurement?: string | null;
  uom?: TrimUom;
  quantity?: number;
  materialCostUsd?: number;
  overheadCostUsd?: number;
  quotedRateUsd?: number;
  status?: SampleStatus;
  targetDate?: string | null;
  remarks?: string | null;
}
