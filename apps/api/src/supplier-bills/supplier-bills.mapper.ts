import type {
  BillStatus,
  Currency,
  SupplierBillRecord,
} from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';

export const SUPPLIER_BILL_INCLUDE = {
  supplier: { select: { id: true, name: true } },
  grnLinks: {
    include: {
      goodsReceipt: {
        select: {
          id: true,
          grnNumber: true,
          purchaseOrder: { select: { poNumber: true } },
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
} satisfies Prisma.SupplierBillInclude;

export type SupplierBillWithRelations = Prisma.SupplierBillGetPayload<{
  include: typeof SUPPLIER_BILL_INCLUDE;
}>;

export function mapSupplierBill(
  row: SupplierBillWithRelations,
): SupplierBillRecord {
  const totalAmount = Number(row.totalAmount);
  const paidAmount = Number(row.paidAmount);
  const dueAmount = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));

  return {
    id: row.id,
    billNumber: row.billNumber,
    supplierId: row.supplierId,
    supplierName: row.supplier.name,
    supplierInvoiceNo: row.supplierInvoiceNo,
    billDate: row.billDate.toISOString(),
    dueDate: row.dueDate ? row.dueDate.toISOString() : null,
    currency: row.currency as Currency,
    totalAmount,
    paidAmount,
    dueAmount,
    status: row.status as BillStatus,
    notes: row.notes,
    grns: row.grnLinks.map((link) => ({
      goodsReceiptId: link.goodsReceipt.id,
      grnNumber: link.goodsReceipt.grnNumber,
      poNumber: link.goodsReceipt.purchaseOrder.poNumber,
      amount: Number(link.amount),
    })),
    payments: row.payments.map((payment) => ({
      id: payment.id,
      bankAccountId: payment.bankAccountId,
      bankAccountName: payment.bankAccount.name,
      paymentDate: payment.paymentDate.toISOString(),
      amount: Number(payment.amount),
      reference: payment.reference,
      note: payment.note,
      createdAt: payment.createdAt.toISOString(),
    })),
    createdAt: row.createdAt.toISOString(),
  };
}
