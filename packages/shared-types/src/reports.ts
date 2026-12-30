export type ReportExportDataset =
  | 'job-profitability'
  | 'ar-aging'
  | 'buyer-bills'
  | 'expenses';

export interface JobProfitabilityRow {
  orderId: string;
  orderNumber: string;
  companyName: string;
  styleNumber: string | null;
  status: string;
  orderValueUsd: number;
  goodQty: number;
  rejectedQty: number;
  yieldPercent: number;
  orderDate: string;
}

export interface TopBuyerSummary {
  companyId: string;
  companyName: string;
  orderCount: number;
  totalOrderValueUsd: number;
  billedUsd: number;
  realizedUsd: number;
}

export interface ExecutiveMisReport {
  generatedAt: string;
  kpis: {
    totalOrderValueUsd: number;
    totalBilledUsd: number;
    totalRealizedUsd: number;
    activeLcValueUsd: number;
    totalSupplierPayableBdt: number;
    monthlyExpensesBdt: number;
    cashAndBankBdt: number;
    cashAndBankUsd: number;
    averageProductionYieldPct: number;
  };
  topBuyers: TopBuyerSummary[];
  jobProfitability: JobProfitabilityRow[];
}

export interface BondRegisterRow {
  rmLotId: string;
  rmCode: string;
  rmName: string;
  color: string;
  dyeLot: string;
  uom: string;
  totalReceived: number;
  totalIssued: number;
  closingBalance: number;
  lastMovementAt: string | null;
}

export interface BondRegisterSummary {
  generatedAt: string;
  activeExportLcCount: number;
  activeExportLcValueUsd: number;
  totalLotsTracked: number;
  rows: BondRegisterRow[];
}
