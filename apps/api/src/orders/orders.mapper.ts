import type {
  OrderPriority,
  OrderSizeSplit,
  OrderStatus,
  SalesOrderDetailRecord,
  SalesOrderItemRecord,
  SalesOrderRecord,
  TrimUom,
} from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';

export const ORDER_LIST_INCLUDE = {
  company: { select: { id: true, name: true } },
  contact: { select: { id: true, name: true } },
  createdBy: { select: { id: true, fullName: true } },
  items: { orderBy: { createdAt: 'asc' as const } },
  piLinks: { include: { pi: { select: { piNumber: true } } } },
} satisfies Prisma.SalesOrderInclude;

export const ORDER_DETAIL_INCLUDE = {
  ...ORDER_LIST_INCLUDE,
  history: {
    include: { actor: { select: { fullName: true } } },
    orderBy: { createdAt: 'desc' as const },
  },
} satisfies Prisma.SalesOrderInclude;

export type OrderWithListRelations = Prisma.SalesOrderGetPayload<{
  include: typeof ORDER_LIST_INCLUDE;
}>;

export type OrderWithDetailRelations = Prisma.SalesOrderGetPayload<{
  include: typeof ORDER_DETAIL_INCLUDE;
}>;

export function groupOrderUoms(
  items: ReadonlyArray<{ uom: string; quantity: Prisma.Decimal | number }>,
): Array<{ uom: TrimUom; quantity: number }> {
  const map = new Map<TrimUom, number>();
  for (const item of items) {
    const uom = item.uom as TrimUom;
    map.set(uom, Number(((map.get(uom) ?? 0) + Number(item.quantity)).toFixed(2)));
  }
  return Array.from(map.entries()).map(([uom, quantity]) => ({ uom, quantity }));
}

export function mapOrderItem(
  item: OrderWithListRelations['items'][number],
): SalesOrderItemRecord {
  const breakdown = Array.isArray(item.sizeBreakdown)
    ? (item.sizeBreakdown as unknown as OrderSizeSplit[])
    : [];

  return {
    id: item.id,
    itemCatalogueId: item.itemCatalogueId,
    itemName: item.itemName,
    hsCode: item.hsCode,
    styleNumber: item.styleNumber,
    poNumber: item.poNumber,
    jobNumber: item.jobNumber,
    color: item.color,
    measurement: item.measurement,
    uom: item.uom as TrimUom,
    quantity: Number(item.quantity),
    rateUsd: Number(item.rateUsd),
    lineTotalUsd: Number(item.lineTotalUsd),
    readyQty: Number(item.readyQty),
    deliveredQty: Number(item.deliveredQty),
    sizeBreakdown: breakdown,
  };
}

export function mapOrderRecord(order: OrderWithListRelations): SalesOrderRecord {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    companyId: order.companyId,
    companyName: order.company.name,
    contactId: order.contactId,
    contactName: order.contact?.name ?? null,
    poNumber: order.poNumber,
    endBuyer: order.endBuyer,
    styleNumber: order.styleNumber,
    season: order.season,
    jobNumber: order.jobNumber,
    orderDate: order.orderDate.toISOString(),
    deliveryDate: order.deliveryDate ? order.deliveryDate.toISOString() : null,
    priority: order.priority as OrderPriority,
    status: order.status as OrderStatus,
    totalAmountUsd: Number(order.totalAmountUsd),
    uomSummary: groupOrderUoms(order.items),
    itemsCount: order.items.length,
    linkedPiNumbers: order.piLinks.map((link) => link.pi.piNumber),
    createdById: order.createdById,
    createdByName: order.createdBy.fullName,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export function mapOrderDetail(
  order: OrderWithDetailRelations,
): SalesOrderDetailRecord {
  return {
    ...mapOrderRecord(order),
    remarks: order.remarks,
    items: order.items.map(mapOrderItem),
    history: order.history.map((entry) => ({
      id: entry.id,
      fromStatus: entry.fromStatus as OrderStatus | null,
      toStatus: entry.toStatus as OrderStatus,
      note: entry.note,
      actorName: entry.actor.fullName,
      createdAt: entry.createdAt.toISOString(),
    })),
  };
}
