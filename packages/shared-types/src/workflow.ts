import type { CompanyStatus, TrimUom } from './enums';

export type OrderProcessingStage =
  | 'ORDER_RECEIVED'
  | 'PURCHASE_PROCESSING'
  | 'PRODUCTION_RUNNING'
  | 'READY_FOR_DELIVERY'
  | 'DELIVERED'
  | 'ISSUE_AFTER_DELIVERY';

export type PiStatementStage =
  | 'PI_MADE'
  | 'LC_RECEIVED'
  | 'DELIVERED'
  | 'BILLED'
  | 'PAID';

export interface BuyingHouseRecord {
  id: string;
  name: string;
  country: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  status: CompanyStatus;
  orderCount: number;
  createdAt: string;
}

export interface CreateBuyingHousePayload {
  name: string;
  country?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface UpdateBuyingHousePayload {
  name?: string;
  country?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  status?: CompanyStatus;
}

export interface ProcessingItemRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  factoryName: string;
  orderStatus: string;
  deliveryDate: string | null;
  itemName: string;
  color: string | null;
  measurement: string | null;
  hsCode: string | null;
  uom: TrimUom;
  orderedQty: number;
  readyQty: number;
  deliveredQty: number;
  inStockQty: number;
  stage: OrderProcessingStage;
  canCompleteOrder: boolean;
}

export interface RouteToProductionPayload {
  department: string;
  machineName?: string;
  targetDate?: string;
}

export interface RouteToPurchasePayload {
  supplierId: string;
  unitPrice: number;
  currency?: 'BDT' | 'USD';
  expectedDate?: string;
}

export interface AllocateInventoryPayload {
  quantity: number;
}

export interface PiStatementRow {
  piId: string;
  piNumber: string;
  piDate: string;
  factoryName: string;
  orderNumbers: string[];
  piValueUsd: number;
  stage: PiStatementStage;
  lcNumbers: string[];
  billNumbers: string[];
  billedUsd: number;
  paidUsd: number;
}
