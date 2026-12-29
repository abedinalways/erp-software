import type { OrderStatus, ProductionStatus, TrimUom } from './enums';

export interface DashboardKpiSummary {
  openOrdersCount: number;
  pendingApprovalCount: number;
  activeSamplesCount: number;
  runningProductionCount: number;
  inTransitDeliveriesCount: number;
  lowStockRmCount: number;
  openOrdersValueUsd: number;
}

export interface DashboardPipelineStage {
  key: string;
  label: string;
  count: number;
  href: string;
}

export interface DashboardProductionSlice {
  status: ProductionStatus;
  label: string;
  count: number;
}

export interface DashboardRecentOrder {
  id: string;
  orderNumber: string;
  companyName: string;
  styleNumber: string | null;
  totalAmountUsd: number;
  status: OrderStatus;
  deliveryDate: string | null;
}

export interface DashboardLowStockAlert {
  id: string;
  rmName: string;
  color: string;
  dyeLot: string;
  uom: TrimUom;
  quantityOnHand: number;
  reorderLevel: number;
}

export interface DashboardOverviewPayload {
  kpis: DashboardKpiSummary;
  pipeline: DashboardPipelineStage[];
  productionBreakdown: DashboardProductionSlice[];
  recentOrders: DashboardRecentOrder[];
  lowStockAlerts: DashboardLowStockAlert[];
}
