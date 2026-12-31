import type { OrderPriority, OrderStatus, TrimUom } from './enums';

export interface OrderSizeSplit {
  size: string;
  qty: number;
}

export interface SalesOrderItemInput {
  itemCatalogueId?: string | null;
  itemName: string;
  hsCode?: string | null;
  styleNumber?: string | null;
  poNumber?: string | null;
  jobNumber?: string | null;
  color?: string | null;
  measurement?: string | null;
  uom: TrimUom;
  quantity: number;
  rateUsd: number;
  sizeBreakdown?: OrderSizeSplit[];
}

export interface SalesOrderItemRecord extends SalesOrderItemInput {
  id: string;
  lineTotalUsd: number;
  readyQty: number;
  deliveredQty: number;
}

export interface OrderHistoryRecord {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  actorName: string;
  createdAt: string;
}

export interface SalesOrderRecord {
  id: string;
  orderNumber: string;
  companyId: string;
  companyName: string;
  contactId: string | null;
  contactName: string | null;
  poNumber: string | null;
  endBuyer: string | null;
  styleNumber: string | null;
  season: string | null;
  jobNumber: string | null;
  orderDate: string;
  deliveryDate: string | null;
  priority: OrderPriority;
  status: OrderStatus;
  totalAmountUsd: number;
  uomSummary: Array<{ uom: TrimUom; quantity: number }>;
  itemsCount: number;
  linkedPiNumbers: string[];
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface SalesOrderDetailRecord extends SalesOrderRecord {
  remarks: string | null;
  items: SalesOrderItemRecord[];
  history: OrderHistoryRecord[];
}

export interface CreateOrderRequest {
  companyId: string;
  contactId?: string | null;
  buyingHouseId?: string | null;
  poNumber?: string | null;
  endBuyer?: string | null;
  styleNumber?: string | null;
  season?: string | null;
  jobNumber?: string | null;
  orderDate?: string;
  deliveryDate?: string | null;
  priority?: OrderPriority;
  submitForApproval?: boolean;
  remarks?: string | null;
  items: SalesOrderItemInput[];
}

export interface UpdateOrderRequest {
  contactId?: string | null;
  poNumber?: string | null;
  endBuyer?: string | null;
  styleNumber?: string | null;
  season?: string | null;
  jobNumber?: string | null;
  orderDate?: string;
  deliveryDate?: string | null;
  priority?: OrderPriority;
  remarks?: string | null;
  items?: SalesOrderItemInput[];
}

export interface OrderStatusTransitionRequest {
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  note?: string | null;
}

export interface ProformaInvoiceOrderLink {
  orderId: string;
  orderNumber: string;
  styleNumber: string | null;
  totalAmountUsd: number;
}

export interface ProformaInvoiceRecord {
  id: string;
  piNumber: string;
  companyId: string;
  companyName: string;
  piDate: string;
  piValueUsd: number;
  hsCode: string | null;
  tolerancePercent: number;
  ourBankName: string;
  ourBankSwift: string | null;
  ourBankAccountNo: string | null;
  advisingBank: string;
  paymentTerms: string;
  orders: ProformaInvoiceOrderLink[];
  createdByName: string;
  createdAt: string;
}

export interface ProformaInvoiceDetailRecord extends ProformaInvoiceRecord {
  companyAddress: string | null;
  offerValidity: string;
  packingTerms: string;
  shipmentTerms: string;
  deliveryTerms: string;
  documentsTerms: string;
  otherTerms: string | null;
  items: Array<SalesOrderItemRecord & { orderNumber: string; styleNumber: string | null }>;
}

export interface CreatePiRequest {
  companyId: string;
  orderIds: string[];
  piNumber?: string | null;
  piDate?: string;
  piValueUsd?: number;
  hsCode?: string | null;
  tolerancePercent?: number;
  ourBankName: string;
  ourBankSwift?: string | null;
  ourBankAccountNo?: string | null;
  advisingBank: string;
  offerValidity: string;
  packingTerms?: string;
  shipmentTerms?: string;
  deliveryTerms?: string;
  paymentTerms: string;
  documentsTerms?: string;
  otherTerms?: string | null;
}
