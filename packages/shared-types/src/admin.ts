import type { Currency, SystemRolePreset, TrimUom } from './enums';
import type { PermissionKey } from './permissions';

export interface OrganizationProfile {
  id: string;
  name: string;
  tagline: string | null;
  headOfficeAddress: string | null;
  factoryAddress: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  binNumber: string | null;
  ercNumber: string | null;
  orderPrefix: string;
  piPrefix: string;
  billPrefix: string;
  defaultCurrency: Currency;
  updatedAt: string;
}

export interface UpdateOrganizationRequest {
  name?: string;
  tagline?: string | null;
  headOfficeAddress?: string | null;
  factoryAddress?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  binNumber?: string | null;
  ercNumber?: string | null;
  orderPrefix?: string;
  piPrefix?: string;
  billPrefix?: string;
  defaultCurrency?: Currency;
}

export interface EmployeeItem {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  rolePreset: SystemRolePreset;
  customPermissions: PermissionKey[];
  resolvedPermissionCount: number;
  isActive: boolean;
  isBlocked: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface CreateEmployeeRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string | null;
  department?: string | null;
  designation?: string | null;
  rolePreset: SystemRolePreset;
  customPermissions?: PermissionKey[];
}

export interface UpdateEmployeeRequest {
  fullName?: string;
  phone?: string | null;
  department?: string | null;
  designation?: string | null;
  rolePreset?: SystemRolePreset;
  customPermissions?: PermissionKey[];
  isActive?: boolean;
  isBlocked?: boolean;
}

export type CatalogueFieldType = 'text' | 'number' | 'select';

export interface CatalogueFieldDefinition {
  name: string;
  type: CatalogueFieldType;
  required: boolean;
  choices?: string[];
}

export interface ItemCatalogueRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  defaultUom: TrimUom;
  description: string | null;
  specFields: CatalogueFieldDefinition[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemCatalogueRequest {
  code: string;
  name: string;
  category: string;
  defaultUom: TrimUom;
  description?: string | null;
  specFields?: CatalogueFieldDefinition[];
}

export interface UpdateItemCatalogueRequest {
  code?: string;
  name?: string;
  category?: string;
  defaultUom?: TrimUom;
  description?: string | null;
  specFields?: CatalogueFieldDefinition[];
  isActive?: boolean;
}

export interface RmCatalogueRecord {
  id: string;
  code: string;
  name: string;
  countSpec: string | null;
  defaultUom: TrimUom;
  reorderLevel: number;
  trackColorAndLot: boolean;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRmCatalogueRequest {
  code: string;
  name: string;
  countSpec?: string | null;
  defaultUom: TrimUom;
  reorderLevel?: number;
  trackColorAndLot?: boolean;
  description?: string | null;
}

export interface UpdateRmCatalogueRequest {
  code?: string;
  name?: string;
  countSpec?: string | null;
  defaultUom?: TrimUom;
  reorderLevel?: number;
  trackColorAndLot?: boolean;
  description?: string | null;
  isActive?: boolean;
}
