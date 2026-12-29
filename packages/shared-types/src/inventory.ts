import type { Currency, TrimUom } from './enums';

export const SUPPLIER_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export type SupplierStatus = (typeof SUPPLIER_STATUSES)[number];

export const PURCHASE_KINDS = ['RAW_MATERIAL', 'FINISHED_ITEM'] as const;
export type PurchaseKind = (typeof PURCHASE_KINDS)[number];

export const PURCHASE_STATUSES = [
  'PENDING',
  'ORDERED',
  'PARTIALLY_RECEIVED',
  'RECEIVED',
  'CANCELLED',
] as const;
export type PurchaseStatus = (typeof PURCHASE_STATUSES)[number];

export interface SupplierRecord {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  leadTimeDays: number | null;
  rating: number | null;
  status: SupplierStatus;
  purchaseOrdersCount: number;
  createdAt: string;
}

export interface CreateSupplierRequest {
  name: string;
  contactPerson?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  leadTimeDays?: number | null;
  rating?: number | null;
}

export interface UpdateSupplierRequest extends Partial<CreateSupplierRequest> {
  status?: SupplierStatus;
}

export interface RmStockLotRecord {
  id: string;
  rmCatalogueId: string;
  rmCode: string;
  rmName: string;
  countSpec: string | null;
  color: string;
  dyeLot: string;
  uom: TrimUom;
  quantityOnHand: number;
  reorderLevel: number;
  isLowStock: boolean;
  updatedAt: string;
}

export interface RmStockAdjustRequest {
  rmCatalogueId: string;
  color: string;
  dyeLot: string;
  direction: 'IN' | 'OUT';
  quantity: number;
  reason?: string | null;
  referenceCode?: string | null;
}

export interface FinishedStockRecord {
  id: string;
  itemName: string;
  color: string | null;
  measurement: string | null;
  uom: TrimUom;
  quantityOnHand: number;
  updatedAt: string;
}

export interface FinishedStockAdjustRequest {
  itemCatalogueId?: string | null;
  itemName: string;
  color?: string | null;
  measurement?: string | null;
  uom: TrimUom;
  direction: 'IN' | 'OUT';
  quantity: number;
  reason?: string | null;
}

export interface WastageRecord {
  id: string;
  itemName: string;
  color: string | null;
  uom: TrimUom;
  quantityAvailable: number;
  note: string | null;
  updatedAt: string;
}

export interface CreateWastageRequest {
  itemName: string;
  color?: string | null;
  uom: TrimUom;
  quantity: number;
  note?: string | null;
}

export interface SellWastageRequest {
  quantitySold: number;
  buyerName: string;
  saleAmountBdt: number;
  note?: string | null;
}

export interface PurchaseItemInput {
  rmCatalogueId?: string | null;
  itemCatalogueId?: string | null;
  itemName: string;
  color?: string | null;
  dyeLot?: string | null;
  uom: TrimUom;
  quantityOrdered: number;
  unitPrice: number;
}

export interface PurchaseItemRecord extends PurchaseItemInput {
  id: string;
  quantityReceived: number;
  lineTotal: number;
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  kind: PurchaseKind;
  supplierId: string;
  supplierName: string;
  currency: Currency;
  status: PurchaseStatus;
  expectedDate: string | null;
  totalAmount: number;
  notes: string | null;
  items: PurchaseItemRecord[];
  createdAt: string;
}

export interface CreatePurchaseOrderRequest {
  kind: PurchaseKind;
  supplierId: string;
  currency: Currency;
  expectedDate?: string | null;
  notes?: string | null;
  items: PurchaseItemInput[];
}

export interface ReceivePurchaseRequest {
  items: Array<{
    purchaseItemId: string;
    receiveQty: number;
    dyeLot?: string | null;
  }>;
  note?: string | null;
}
