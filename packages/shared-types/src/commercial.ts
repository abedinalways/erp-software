import type { Currency } from './enums';

export type AccountCategory = 'BANK' | 'OVERDRAFT' | 'MFS' | 'CASH';

export type LcStatus =
  | 'DRAFT'
  | 'OPENED'
  | 'AMENDED'
  | 'DOCS_SUBMITTED'
  | 'ACCEPTED'
  | 'MATURED'
  | 'REALIZED';

export type BillType = 'LC_COMMERCIAL' | 'CASH_INVOICE';

export type BillStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'CANCELLED';

export interface BankAccountRecord {
  id: string;
  name: string;
  category: AccountCategory;
  bankName: string | null;
  branchName: string | null;
  accountNumber: string | null;
  swiftCode: string | null;
  routingNumber: string | null;
  currency: Currency;
  openingBalance: number;
  currentBalance: number;
  isLcEligible: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBankAccountPayload {
  name: string;
  category: AccountCategory;
  bankName?: string;
  branchName?: string;
  accountNumber?: string;
  swiftCode?: string;
  routingNumber?: string;
  currency: Currency;
  openingBalance?: number;
}

export interface UpdateBankAccountPayload {
  name?: string;
  bankName?: string;
  branchName?: string;
  accountNumber?: string;
  swiftCode?: string;
  routingNumber?: string;
  isActive?: boolean;
}

export interface AccountTransferRecord {
  id: string;
  transferNumber: string;
  fromAccountId: string;
  fromAccountName: string;
  toAccountId: string;
  toAccountName: string;
  amount: number;
  currency: Currency;
  transferDate: string;
  reference: string | null;
  note: string | null;
  createdAt: string;
}

export interface CreateAccountTransferPayload {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  transferDate?: string;
  reference?: string;
  note?: string;
}

export interface LcLinkedPi {
  piId: string;
  piNumber: string;
  piValueUsd: number;
  piDate: string;
}

export interface LcAmendmentRecord {
  id: string;
  amendmentNo: number;
  amendmentDate: string;
  newLcValueUsd: number | null;
  newShipmentDate: string | null;
  newExpiryDate: string | null;
  summary: string;
  createdAt: string;
}

export interface LetterOfCreditRecord {
  id: string;
  lcNumber: string;
  companyId: string;
  companyName: string;
  beneficiaryAccountId: string | null;
  beneficiaryAccountName: string | null;
  issuingBank: string;
  advisingBank: string | null;
  lcDate: string;
  shipmentDate: string | null;
  expiryDate: string | null;
  tenorDays: number;
  maturityDate: string | null;
  lcValueUsd: number;
  status: LcStatus;
  docsSubmittedAt: string | null;
  acceptedAt: string | null;
  realizedAt: string | null;
  realizedAmountUsd: number | null;
  remarks: string | null;
  linkedPis: LcLinkedPi[];
  amendments: LcAmendmentRecord[];
  billCount: number;
  billedAmountUsd: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLcPayload {
  lcNumber: string;
  companyId: string;
  beneficiaryAccountId?: string;
  issuingBank: string;
  advisingBank?: string;
  lcDate?: string;
  shipmentDate?: string;
  expiryDate?: string;
  tenorDays?: number;
  lcValueUsd: number;
  status?: 'DRAFT' | 'OPENED';
  piIds: string[];
  remarks?: string;
}

export interface UpdateLcStagePayload {
  status: LcStatus;
  maturityDate?: string;
  realizedAmountUsd?: number;
  remarks?: string;
}

export interface AddLcAmendmentPayload {
  amendmentDate?: string;
  newLcValueUsd?: number;
  newShipmentDate?: string;
  newExpiryDate?: string;
  summary: string;
}

export interface LcNegotiationPack {
  lc: LetterOfCreditRecord;
  buyerAddress: string | null;
  beneficiaryBank: {
    name: string;
    bankName: string | null;
    branchName: string | null;
    accountNumber: string | null;
    swiftCode: string | null;
    routingNumber: string | null;
  } | null;
  bills: {
    id: string;
    billNumber: string;
    billDate: string;
    totalAmount: number;
    challans: {
      challanNumber: string;
      gatePassNumber: string;
      dispatchedAt: string;
      amount: number;
    }[];
  }[];
  totalNegotiationUsd: number;
  amountInWords: string;
}

export interface BuyerBillChallanLink {
  challanId: string;
  challanNumber: string;
  gatePassNumber: string;
  dispatchedAt: string;
  amount: number;
}

export interface BuyerBillPaymentRecord {
  id: string;
  bankAccountId: string;
  bankAccountName: string;
  paymentDate: string;
  amount: number;
  bankCharge: number;
  reference: string | null;
  note: string | null;
  createdAt: string;
}

export interface BuyerBillRecord {
  id: string;
  billNumber: string;
  companyId: string;
  companyName: string;
  lcId: string | null;
  lcNumber: string | null;
  billType: BillType;
  billDate: string;
  dueDate: string | null;
  currency: Currency;
  exchangeRateBdt: number | null;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: BillStatus;
  notes: string | null;
  challans: BuyerBillChallanLink[];
  payments: BuyerBillPaymentRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface UnbilledChallanOption {
  id: string;
  challanNumber: string;
  gatePassNumber: string;
  companyId: string;
  companyName: string;
  dispatchedAt: string;
  estimatedAmountUsd: number;
  itemCount: number;
}

export interface CreateBuyerBillPayload {
  companyId: string;
  lcId?: string;
  billType: BillType;
  billDate?: string;
  dueDate?: string;
  currency?: Currency;
  exchangeRateBdt?: number;
  challanIds: string[];
  notes?: string;
}

export interface RecordBillPaymentPayload {
  bankAccountId: string;
  amount: number;
  bankCharge?: number;
  paymentDate?: string;
  reference?: string;
  note?: string;
}
