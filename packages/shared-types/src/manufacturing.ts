export type LabDipStatus = 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export type ComplianceStandard =
  | 'OEKO_TEX_100'
  | 'FSC'
  | 'GRS'
  | 'GOTS'
  | 'ISO_9001'
  | 'BSCI';

export type CertificateHealth = 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';

export interface BomRecipeRecord {
  id: string;
  itemCatalogueId: string;
  itemName: string;
  itemUom: string;
  rmCatalogueId: string;
  rmName: string;
  rmUom: string;
  qtyPer1000Units: number;
  wastagePercent: number;
  notes: string | null;
}

export interface UpsertBomRecipePayload {
  itemCatalogueId: string;
  rmCatalogueId: string;
  qtyPer1000Units: number;
  wastagePercent?: number;
  notes?: string;
}

export interface BomRequirementLine {
  rmCatalogueId: string;
  rmName: string;
  rmUom: string;
  netRequiredQty: number;
  wastagePercent: number;
  grossRequiredQty: number;
  stockOnHand: number;
  shortageQty: number;
}

export interface BomCalculationResult {
  itemCatalogueId: string;
  itemName: string;
  itemUom: string;
  orderQty: number;
  requirements: BomRequirementLine[];
}

export interface LabDipRecord {
  id: string;
  labDipCode: string;
  companyId: string;
  factoryName: string;
  buyerBrand: string | null;
  styleNumber: string | null;
  colorName: string;
  pantoneRef: string | null;
  shadeOption: string;
  status: LabDipStatus;
  submittedAt: string | null;
  approvedAt: string | null;
  remarks: string | null;
  createdAt: string;
}

export interface CreateLabDipPayload {
  companyId: string;
  buyerBrand?: string;
  styleNumber?: string;
  colorName: string;
  pantoneRef?: string;
  shadeOption?: string;
  remarks?: string;
}

export interface UpdateLabDipStatusPayload {
  status: LabDipStatus;
  shadeOption?: string;
  remarks?: string;
}

export interface SupplierCertificateRecord {
  id: string;
  supplierId: string;
  supplierName: string;
  standard: ComplianceStandard;
  certificateNo: string;
  issuedBy: string | null;
  validFrom: string | null;
  expiresAt: string;
  daysUntilExpiry: number;
  health: CertificateHealth;
  notes: string | null;
}

export interface CreateSupplierCertificatePayload {
  supplierId: string;
  standard: ComplianceStandard;
  certificateNo: string;
  issuedBy?: string;
  validFrom?: string;
  expiresAt: string;
  notes?: string;
}
