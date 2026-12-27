export const CURRENCIES = ['USD', 'BDT'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CURRENCY_META: Record<
  Currency,
  { symbol: string; name: string; defaultPrecision: 2 | 4 }
> = {
  USD: { symbol: '$', name: 'US Dollar', defaultPrecision: 4 },
  BDT: { symbol: '৳', name: 'Bangladeshi Taka', defaultPrecision: 2 },
};

/**
 * Complete Garments Trims & Accessories Units of Measure.
 * Prevents legacy ERP bugs where yard/gross/kg were collapsed into "pcs".
 */
export const TRIM_UOMS = [
  'pcs',
  'dozen',
  'gross',
  'great_gross',
  'yard',
  'meter',
  'kg',
  'lbs',
  'cone',
  'roll',
  'spool',
  'pack',
  'carton',
  'set',
] as const;
export type TrimUom = (typeof TRIM_UOMS)[number];

export interface TrimUomMeta {
  readonly label: string;
  readonly shortLabel: string;
  readonly category: 'count' | 'length' | 'weight' | 'packaging';
  /** Piece conversion factor when unit represents a fixed count of pieces. */
  readonly piecesPerUnit?: number;
}

export const TRIM_UOM_LABELS: Record<TrimUom, TrimUomMeta> = {
  pcs: { label: 'Pieces', shortLabel: 'pcs', category: 'count', piecesPerUnit: 1 },
  dozen: { label: 'Dozen', shortLabel: 'dz', category: 'count', piecesPerUnit: 12 },
  gross: { label: 'Gross', shortLabel: 'gross', category: 'count', piecesPerUnit: 144 },
  great_gross: {
    label: 'Great Gross',
    shortLabel: 'gg',
    category: 'count',
    piecesPerUnit: 1728,
  },
  yard: { label: 'Yard', shortLabel: 'yd', category: 'length' },
  meter: { label: 'Meter', shortLabel: 'm', category: 'length' },
  kg: { label: 'Kilogram', shortLabel: 'kg', category: 'weight' },
  lbs: { label: 'Pound', shortLabel: 'lbs', category: 'weight' },
  cone: { label: 'Cone', shortLabel: 'cone', category: 'packaging' },
  roll: { label: 'Roll', shortLabel: 'roll', category: 'packaging' },
  spool: { label: 'Spool', shortLabel: 'spool', category: 'packaging' },
  pack: { label: 'Pack', shortLabel: 'pack', category: 'packaging' },
  carton: { label: 'Carton', shortLabel: 'ctn', category: 'packaging' },
  set: { label: 'Set', shortLabel: 'set', category: 'count' },
};

/**
 * Separates LC-eligible banking accounts from Cash and MFS (bKash/Nagad/Rocket),
 * fixing the legacy bug where bKash wallets polluted LC Proforma Invoice dropdowns.
 */
export const FINANCIAL_ACCOUNT_TYPES = [
  'BANK',
  'OVERDRAFT',
  'CASH',
  'MFS',
] as const;
export type FinancialAccountType = (typeof FINANCIAL_ACCOUNT_TYPES)[number];

export const FINANCIAL_ACCOUNT_TYPE_META: Record<
  FinancialAccountType,
  { label: string; isLcEligible: boolean }
> = {
  BANK: { label: 'Bank Account', isLcEligible: true },
  OVERDRAFT: { label: 'Overdraft (OD)', isLcEligible: true },
  CASH: { label: 'Cash in Hand', isLcEligible: false },
  MFS: { label: 'Mobile Financial Service (MFS)', isLcEligible: false },
};

export const MFS_PROVIDERS = ['BKASH', 'NAGAD', 'ROCKET', 'UPAY'] as const;
export type MfsProvider = (typeof MFS_PROVIDERS)[number];

export const COMPANY_STATUSES = ['ACTIVE', 'INACTIVE', 'BLACKLISTED'] as const;
export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export const ORDER_STATUSES = [
  'DRAFT',
  'PENDING_APPROVAL',
  'APPROVED',
  'IN_PROGRESS',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
export type OrderPriority = (typeof ORDER_PRIORITIES)[number];

export const PROCESSING_STAGES = [
  'ORDER_RECEIVED',
  'PURCHASE',
  'PRODUCTION',
  'DELIVERY',
  'ISSUE_AFTER_DELIVERY',
] as const;
export type ProcessingStage = (typeof PROCESSING_STAGES)[number];

export const PRODUCTION_STATUSES = [
  'QUEUED',
  'IN_PRODUCTION',
  'ON_HOLD',
  'MATERIAL_SHORTAGE',
  'PARTIAL_COMPLETED',
  'COMPLETED',
  'CANCELLED',
] as const;
export type ProductionStatus = (typeof PRODUCTION_STATUSES)[number];

export const LC_STAGES = [
  'OPEN',
  'DOCS_FROM_FACTORY',
  'SUBMITTED_TO_BANK',
  'WAITING_ACCEPTANCE',
  'ACCEPTED',
  'PURCHASED',
  'SETTLED',
] as const;
export type LcStage = (typeof LC_STAGES)[number];

/**
 * Includes COMMERCIAL and PRODUCTION role presets that were missing in legacy ERP.
 */
export const SYSTEM_ROLE_PRESETS = [
  'SUPER_ADMIN',
  'ADMIN',
  'MARKETING',
  'COMMERCIAL',
  'PRODUCTION',
  'INVENTORY',
  'ACCOUNTS',
  'DELIVERY',
  'EMPLOYEE',
] as const;
export type SystemRolePreset = (typeof SYSTEM_ROLE_PRESETS)[number];
