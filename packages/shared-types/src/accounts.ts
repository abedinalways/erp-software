import type { BillStatus } from './commercial';
import type { Currency } from './enums';

export type ExpenseCategory =
  | 'CONVEYANCE'
  | 'ENTERTAINMENT'
  | 'FACTORY_RENT'
  | 'UTILITIES'
  | 'OFFICE_SUPPLIES'
  | 'TELEPHONE_INTERNET'
  | 'SALARIES'
  | 'TRANSPORT'
  | 'MAINTENANCE'
  | 'PRINTING_STATIONERY'
  | 'SECURITY'
  | 'STAFF_WELFARE'
  | 'MARKETING_PROMOTION'
  | 'BANK_CHARGES'
  | 'OFFICE_ADMIN'
  | 'OTHER';

export interface ExpenseLineItem {
  description: string;
  amount: number;
  remarks?: string;
}

export interface AgingBuckets {
  days0to30: number;
  days31to60: number;
  days61to90: number;
  days90Plus: number;
}

export interface BuyerReceivableRow {
  companyId: string;
  companyName: string;
  currency: Currency;
  billCount: number;
  totalBilled: number;
  totalPaid: number;
  outstanding: number;
  overdueCount: number;
  aging: AgingBuckets;
}

export interface ReceivablesOverview {
  totalOutstandingUsd: number;
  totalOutstandingBdt: number;
  overdueBillCount: number;
  rows: BuyerReceivableRow[];
}

export interface SupplierPayableRow {
  supplierId: string;
  supplierName: string;
  currency: Currency;
  billCount: number;
  totalBilled: number;
  totalPaid: number;
  outstanding: number;
  unbilledGrnCount: number;
  unbilledGrnAmount: number;
}

export interface PayablesOverview {
  totalPayableBdt: number;
  totalPayableUsd: number;
  unbilledGrnCount: number;
  unbilledGrnBdt: number;
  rows: SupplierPayableRow[];
}

export interface UnbilledGrnOption {
  id: string;
  grnNumber: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  currency: Currency;
  receivedAmount: number;
  createdAt: string;
}

export interface SupplierBillGrnLink {
  goodsReceiptId: string;
  grnNumber: string;
  poNumber: string;
  amount: number;
}

export interface SupplierBillPaymentRecord {
  id: string;
  bankAccountId: string;
  bankAccountName: string;
  paymentDate: string;
  amount: number;
  reference: string | null;
  note: string | null;
  createdAt: string;
}

export interface SupplierBillRecord {
  id: string;
  billNumber: string;
  supplierId: string;
  supplierName: string;
  supplierInvoiceNo: string | null;
  billDate: string;
  dueDate: string | null;
  currency: Currency;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: BillStatus;
  notes: string | null;
  grns: SupplierBillGrnLink[];
  payments: SupplierBillPaymentRecord[];
  createdAt: string;
}

export interface CreateSupplierBillPayload {
  supplierId: string;
  supplierInvoiceNo?: string;
  billDate?: string;
  dueDate?: string;
  goodsReceiptIds: string[];
  notes?: string;
}

export interface RecordSupplierPaymentPayload {
  bankAccountId: string;
  amount: number;
  paymentDate?: string;
  reference?: string;
  note?: string;
}

export interface ExpenseRecord {
  id: string;
  expenseNumber: string;
  category: ExpenseCategory;
  title: string;
  expenseDate: string;
  currency: Currency;
  amount: number;
  bankAccountId: string | null;
  bankAccountName: string | null;
  reference: string | null;
  boughtFrom: string | null;
  submittedBy: string | null;
  designation: string | null;
  advanceFrom: string | null;
  advanceAmount: number;
  lineItems: ExpenseLineItem[];
  notes: string | null;
  createdAt: string;
}

export interface CreateExpensePayload {
  category: ExpenseCategory;
  title: string;
  expenseDate?: string;
  currency?: Currency;
  amount: number;
  bankAccountId?: string;
  reference?: string;
  boughtFrom?: string;
  submittedBy?: string;
  designation?: string;
  advanceFrom?: string;
  advanceAmount?: number;
  lineItems?: ExpenseLineItem[];
  notes?: string;
}

export interface ExpenseCategoryBreakdown {
  category: ExpenseCategory;
  totalAmount: number;
  count: number;
  percentage: number;
}

export interface ExpenseAnalyticsResponse {
  month: string;
  totalBdt: number;
  totalUsd: number;
  entryCount: number;
  breakdown: ExpenseCategoryBreakdown[];
}
