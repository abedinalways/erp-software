import type { ProductionStatus, TrimUom } from './enums';

export const DELIVERY_STATUSES = ['IN_TRANSIT', 'DELIVERED'] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const PRODUCTION_DEPARTMENTS = [
  'Drawstring & Braiding',
  'Elastic & Tape',
  'Woven Label',
  'Printed Label',
  'Offset & Hang Tag',
  'Screen & Heat Transfer',
  'Packaging & Polybag',
] as const;

export interface ProductionOrderRecord {
  id: string;
  jobNumber: string;
  salesOrderItemId: string | null;
  orderNumber: string | null;
  companyName: string | null;
  itemName: string;
  color: string | null;
  measurement: string | null;
  uom: TrimUom;
  department: string;
  machineName: string | null;
  targetQty: number;
  goodQty: number;
  rejectedQty: number;
  status: ProductionStatus;
  targetDate: string | null;
  rmConsumedCount: number;
  createdAt: string;
}

export interface CreateProductionOrderRequest {
  salesOrderItemId?: string | null;
  itemName: string;
  color?: string | null;
  measurement?: string | null;
  uom: TrimUom;
  department: string;
  machineName?: string | null;
  targetQty: number;
  targetDate?: string | null;
}

export interface RecordProductionOutputRequest {
  goodQty: number;
  rejectedQty?: number;
  status?: ProductionStatus;
  logRejectionToWastage?: boolean;
  note?: string | null;
}

export interface ConsumeProductionRmRequest {
  rmLotId: string;
  quantity: number;
  note?: string | null;
}

export interface DeliveryChallanItemRecord {
  id: string;
  salesOrderItemId: string;
  orderNumber: string;
  itemName: string;
  color: string | null;
  measurement: string | null;
  uom: TrimUom;
  quantityDelivered: number;
}

export interface DeliveryChallanRecord {
  id: string;
  challanNumber: string;
  gatePassNumber: string;
  companyId: string;
  companyName: string;
  companyAddress: string | null;
  vehicleNumber: string | null;
  driverName: string | null;
  driverPhone: string | null;
  status: DeliveryStatus;
  isBilled: boolean;
  dispatchedAt: string;
  receivedAt: string | null;
  note: string | null;
  items: DeliveryChallanItemRecord[];
  createdAt: string;
}

export interface CreateDeliveryChallanRequest {
  companyId: string;
  vehicleNumber?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  note?: string | null;
  items: Array<{
    salesOrderItemId: string;
    quantityDelivered: number;
  }>;
}
