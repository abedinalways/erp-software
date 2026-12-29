import type {
  ProformaInvoiceDetailRecord,
  ProformaInvoiceRecord,
} from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';
import { mapOrderItem } from '../orders/orders.mapper';

export const PI_LIST_INCLUDE = {
  company: { select: { id: true, name: true, address: true } },
  createdBy: { select: { id: true, fullName: true } },
  orders: {
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          styleNumber: true,
          totalAmountUsd: true,
        },
      },
    },
  },
} satisfies Prisma.ProformaInvoiceInclude;

export const PI_DETAIL_INCLUDE = {
  company: { select: { id: true, name: true, address: true } },
  createdBy: { select: { id: true, fullName: true } },
  orders: {
    include: {
      order: {
        include: {
          items: { orderBy: { createdAt: 'asc' as const } },
        },
      },
    },
  },
} satisfies Prisma.ProformaInvoiceInclude;

export type PiWithListRelations = Prisma.ProformaInvoiceGetPayload<{
  include: typeof PI_LIST_INCLUDE;
}>;

export type PiWithDetailRelations = Prisma.ProformaInvoiceGetPayload<{
  include: typeof PI_DETAIL_INCLUDE;
}>;

export function mapPiRecord(row: PiWithListRelations): ProformaInvoiceRecord {
  return {
    id: row.id,
    piNumber: row.piNumber,
    companyId: row.companyId,
    companyName: row.company.name,
    piDate: row.piDate.toISOString(),
    piValueUsd: Number(row.piValueUsd),
    hsCode: row.hsCode,
    tolerancePercent: Number(row.tolerancePercent),
    ourBankName: row.ourBankName,
    ourBankSwift: row.ourBankSwift,
    ourBankAccountNo: row.ourBankAccountNo,
    advisingBank: row.advisingBank,
    paymentTerms: row.paymentTerms,
    orders: row.orders.map((link) => ({
      orderId: link.order.id,
      orderNumber: link.order.orderNumber,
      styleNumber: link.order.styleNumber,
      totalAmountUsd: Number(link.order.totalAmountUsd),
    })),
    createdByName: row.createdBy.fullName,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapPiDetail(
  row: PiWithDetailRelations,
): ProformaInvoiceDetailRecord {
  const consolidatedItems = row.orders.flatMap((link) =>
    link.order.items.map((item) => ({
      ...mapOrderItem(item),
      orderNumber: link.order.orderNumber,
      styleNumber: link.order.styleNumber,
    })),
  );

  return {
    ...mapPiRecord(row),
    companyAddress: row.company.address,
    offerValidity: row.offerValidity,
    packingTerms: row.packingTerms,
    shipmentTerms: row.shipmentTerms,
    deliveryTerms: row.deliveryTerms,
    documentsTerms: row.documentsTerms,
    otherTerms: row.otherTerms,
    items: consolidatedItems,
  };
}
