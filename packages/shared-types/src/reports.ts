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
