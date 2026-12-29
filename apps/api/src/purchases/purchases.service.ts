import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Currency,
  PaginatedResult,
  PurchaseKind,
  PurchaseOrderRecord,
  PurchaseStatus,
  TrimUom,
} from '@expotrims/shared-types';
import type {
  CurrencyCode,
  Prisma,
  PurchaseKind as PrismaPurchaseKind,
  PurchaseStatus as PrismaPurchaseStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreatePurchaseOrderDto,
  ReceivePurchaseDto,
} from './dto/purchase.dto';

export interface ListPurchaseQuery {
  page?: number;
  limit?: number;
  search?: string;
  kind?: PurchaseKind;
  status?: PurchaseStatus;
}

const PO_INCLUDE = {
  supplier: { select: { id: true, name: true } },
  items: true,
} satisfies Prisma.PurchaseOrderInclude;

type PoWithRelations = Prisma.PurchaseOrderGetPayload<{
  include: typeof PO_INCLUDE;
}>;

@Injectable()
export class PurchasesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListPurchaseQuery,
  ): Promise<PaginatedResult<PurchaseOrderRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.PurchaseOrderWhereInput = {
      deletedAt: null,
      ...(query.kind ? { kind: query.kind as PrismaPurchaseKind } : {}),
      ...(query.status ? { status: query.status as PrismaPurchaseStatus } : {}),
      ...(search
        ? {
            OR: [
              { poNumber: { contains: search, mode: 'insensitive' } },
              { supplier: { name: { contains: search, mode: 'insensitive' } } },
              {
                items: {
                  some: { itemName: { contains: search, mode: 'insensitive' } },
                },
              },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.purchaseOrder.count({ where }),
      this.prisma.purchaseOrder.findMany({
        where,
        include: PO_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map((row) => this.toRecord(row)),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async create(
    dto: CreatePurchaseOrderDto,
    actorId: string,
  ): Promise<PurchaseOrderRecord> {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id: dto.supplierId, deletedAt: null },
    });
    if (!supplier) {
      throw new NotFoundException('Supplier not found.');
    }

    const preparedItems = dto.items.map((item) => {
      const lineTotal = Number((item.quantityOrdered * item.unitPrice).toFixed(2));
      return {
        rmCatalogueId: item.rmCatalogueId ?? null,
        itemCatalogueId: item.itemCatalogueId ?? null,
        itemName: item.itemName,
        color: item.color ?? null,
        dyeLot: item.dyeLot ?? null,
        uom: item.uom,
        quantityOrdered: item.quantityOrdered,
        unitPrice: item.unitPrice,
        lineTotal,
      };
    });

    const totalAmount = Number(
      preparedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2),
    );
    const poNumber = await this.generatePoNumber();

    const created = await this.prisma.purchaseOrder.create({
      data: {
        poNumber,
        kind: dto.kind as PrismaPurchaseKind,
        supplierId: dto.supplierId,
        currency: dto.currency as CurrencyCode,
        status: 'ORDERED',
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        totalAmount,
        notes: dto.notes ?? null,
        createdById: actorId,
        items: { create: preparedItems },
      },
      include: PO_INCLUDE,
    });

    return this.toRecord(created);
  }

  async receiveGoods(
    purchaseOrderId: string,
    dto: ReceivePurchaseDto,
    actorId: string,
  ): Promise<PurchaseOrderRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findFirst({
        where: { id: purchaseOrderId, deletedAt: null },
        include: PO_INCLUDE,
      });
      if (!po) {
        throw new NotFoundException('Purchase order not found.');
      }
      if (po.status === 'CANCELLED' || po.status === 'RECEIVED') {
        throw new BadRequestException(
          `Cannot receive goods for a PO in ${po.status} status.`,
        );
      }

      let receivedAmount = 0;

      for (const reqItem of dto.items) {
        const line = po.items.find((i) => i.id === reqItem.purchaseItemId);
        if (!line) {
          throw new BadRequestException('Invalid purchase order line item.');
        }

        const remaining =
          Number(line.quantityOrdered) - Number(line.quantityReceived);
        if (reqItem.receiveQty > remaining + 0.0001) {
          throw new BadRequestException(
            `Receive qty (${reqItem.receiveQty}) exceeds remaining (${remaining}) for ${line.itemName}.`,
          );
        }

        const nextReceived = Number(
          (Number(line.quantityReceived) + reqItem.receiveQty).toFixed(2),
        );
        receivedAmount += reqItem.receiveQty * Number(line.unitPrice);

        await tx.purchaseOrderItem.update({
          where: { id: line.id },
          data: { quantityReceived: nextReceived },
        });

        if (po.kind === 'RAW_MATERIAL' && line.rmCatalogueId) {
          const color = line.color?.trim() || 'Natural';
          const dyeLot = (reqItem.dyeLot ?? line.dyeLot)?.trim().toUpperCase() || 'STD';

          const lot = await tx.rawMaterialLot.upsert({
            where: {
              rmCatalogueId_color_dyeLot: {
                rmCatalogueId: line.rmCatalogueId,
                color,
                dyeLot,
              },
            },
            create: {
              rmCatalogueId: line.rmCatalogueId,
              color,
              dyeLot,
              uom: line.uom,
              quantityOnHand: reqItem.receiveQty,
            },
            update: {
              quantityOnHand: { increment: reqItem.receiveQty },
            },
          });

          await tx.stockMovement.create({
            data: {
              rmLotId: lot.id,
              direction: 'IN',
              quantity: reqItem.receiveQty,
              reason: `GRN from ${po.poNumber}`,
              referenceCode: po.poNumber,
              actorId,
            },
          });
        } else if (po.kind === 'FINISHED_ITEM') {
          const existingFg = await tx.finishedGoodsStock.findFirst({
            where: {
              itemName: line.itemName,
              color: line.color,
              uom: line.uom,
            },
          });
          if (existingFg) {
            await tx.finishedGoodsStock.update({
              where: { id: existingFg.id },
              data: { quantityOnHand: { increment: reqItem.receiveQty } },
            });
          } else {
            await tx.finishedGoodsStock.create({
              data: {
                itemCatalogueId: line.itemCatalogueId,
                itemName: line.itemName,
                color: line.color,
                uom: line.uom,
                quantityOnHand: reqItem.receiveQty,
              },
            });
          }
        }
      }

      const grnCount = await tx.goodsReceipt.count();
      const grnNumber = `GRN-${new Date().getFullYear()}-${String(grnCount + 1).padStart(4, '0')}`;

      await tx.goodsReceipt.create({
        data: {
          grnNumber,
          purchaseOrderId: po.id,
          receivedAmount: Number(receivedAmount.toFixed(2)),
          currency: po.currency,
          note: dto.note ?? null,
          receivedById: actorId,
        },
      });

      const refreshedItems = await tx.purchaseOrderItem.findMany({
        where: { purchaseOrderId: po.id },
      });
      const allReceived = refreshedItems.every(
        (i) => Number(i.quantityReceived) >= Number(i.quantityOrdered),
      );

      return tx.purchaseOrder.update({
        where: { id: po.id },
        data: {
          status: allReceived ? 'RECEIVED' : 'PARTIALLY_RECEIVED',
        },
        include: PO_INCLUDE,
      });
    });

    return this.toRecord(updated);
  }

  private async generatePoNumber(): Promise<string> {
    const prefix = `PO-${new Date().getFullYear()}-`;
    const count = await this.prisma.purchaseOrder.count({
      where: { poNumber: { startsWith: prefix } },
    });
    return `${prefix}${String(count + 1).padStart(4, '0')}`;
  }

  private toRecord(row: PoWithRelations): PurchaseOrderRecord {
    return {
      id: row.id,
      poNumber: row.poNumber,
      kind: row.kind as PurchaseKind,
      supplierId: row.supplierId,
      supplierName: row.supplier.name,
      currency: row.currency as Currency,
      status: row.status as PurchaseStatus,
      expectedDate: row.expectedDate ? row.expectedDate.toISOString() : null,
      totalAmount: Number(row.totalAmount),
      notes: row.notes,
      items: row.items.map((item) => ({
        id: item.id,
        rmCatalogueId: item.rmCatalogueId,
        itemCatalogueId: item.itemCatalogueId,
        itemName: item.itemName,
        color: item.color,
        dyeLot: item.dyeLot,
        uom: item.uom as TrimUom,
        quantityOrdered: Number(item.quantityOrdered),
        quantityReceived: Number(item.quantityReceived),
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.lineTotal),
      })),
      createdAt: row.createdAt.toISOString(),
    };
  }
}
