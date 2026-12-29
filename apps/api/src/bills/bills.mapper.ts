import type {
  BillStatus,
  BillType,
  BuyerBillRecord,
  Currency,
} from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';

export const BILL_INCLUDE = {
  company: { select: { id: true, name: true } },
  lc: { select: { id: true, lcNumber: true } },
  challanLinks: {
    include: {
      challan: {
        select: {
          id: true,
          challanNumber: true,
          gatePassNumber: true,
          dispatchedAt: true,
        },
      },
    },
  },
  payments: {
    include: {
      bankAccount: { select: { id: true, name: true } },
    },
    orderBy: { paymentDate: 'desc' as const },
  },
} satisfies Prisma.BuyerBillInclude;

export type BillWithRelations = Prisma.BuyerBillGetPayload<{
  include: typeof BILL_INCLUDE;
}>;

export function mapBuyerBill(row: BillWithRelations): BuyerBillRecord {
  const totalAmount = Number(row.totalAmount);
  const paidAmount = Number(row.paidAmount);
  const dueAmount = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));

  return {
    id: row.id,
    billNumber: row.billNumber,
    companyId: row.companyId,
    companyName: row.company.name,
    lcId: row.lcId,
    lcNumber: row.lc?.lcNumber ?? null,
    billType: row.billType as BillType,
    billDate: row.billDate.toISOString(),
    dueDate: row.dueDate ? row.dueDate.toISOString() : null,
    currency: row.currency as Currency,
    exchangeRateBdt:
      row.exchangeRateBdt !== null ? Number(row.exchangeRateBdt) : null,
    totalAmount,
    paidAmount,
    dueAmount,
    status: row.status as BillStatus,
    notes: row.notes,
    challans: row.challanLinks.map((link) => ({
      challanId: link.challan.id,
      challanNumber: link.challan.challanNumber,
      gatePassNumber: link.challan.gatePassNumber,
      dispatchedAt: link.challan.dispatchedAt.toISOString(),
      amount: Number(link.amount),
    })),
    payments: row.payments.map((payment) => ({
      id: payment.id,
      bankAccountId: payment.bankAccountId,
      bankAccountName: payment.bankAccount.name,
      paymentDate: payment.paymentDate.toISOString(),
      amount: Number(payment.amount),
      bankCharge: Number(payment.bankCharge),
      reference: payment.reference,
      note: payment.note,
      createdAt: payment.createdAt.toISOString(),
    })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
