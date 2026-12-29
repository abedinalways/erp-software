import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  OrderProcessingStage,
  PaginatedResult,
  ProcessingItemRecord,
  TrimUom,
} from '@expotrims/shared-types';
import type {
  CurrencyCode,
  Prisma,
  ProcessingStage as PrismaProcessingStage,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  AllocateInventoryDto,
  RouteToProductionDto,
  RouteToPurchaseDto,
} from './dto/processing.dto';

export interface ListProcessingQuery {
  page?: number;
  limit?: number;
  stage?: OrderProcessingStage;
  search?: string;
}

@Injectable()
export class ProcessingService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListProcessingQuery,
  ): Promise<PaginatedResult<ProcessingItemRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 25));
    const search = query.search?.trim();

    const where: Prisma.SalesOrderItemWhereInput = {
      order: {
        deletedAt: null,
        status: { in: ['APPROVED', 'IN_PROGRESS', 'COMPLETED'] },
      },
      ...(query.stage
        ? { processingStage: query.stage as PrismaProcessingStage }
        : {}),
      ...(search
        ? {
            OR: [
              { itemName: { contains: search, mode: 'insensitive' } },
              { order: { orderNumber: { contains: search, mode: 'insensitive' } } },
              {
                order: {
                  company: { name: { contains: search, mode: 'insensitive' } },
                },
              },
            ],
          }
        : {}),
    };

    const [total, rows, stocks] = await Promise.all([
      this.prisma.salesOrderItem.count({ where }),
      this.prisma.salesOrderItem.findMany({
        where,
        include: {
          order: {
            include: {
              company: { select: { name: true } },
              items: { select: { quantity: true, deliveredQty: true } },
            },
          },
        },
        orderBy: [{ order: { deliveryDate: 'asc' } }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.finishedGoodsStock.findMany({
        where: { quantityOnHand: { gt: 0 } },
      }),
    ]);

    const stockByName = new Map<string, number>();
    for (const stock of stocks) {
      const key = stock.itemName.trim().toLowerCase();
      stockByName.set(
        key,
        Number(((stockByName.get(key) ?? 0) + Number(stock.quantityOnHand)).toFixed(2)),
      );
    }

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map((row) => {
        const orderedQty = Number(row.quantity);
        const readyQty = Number(row.readyQty);
        const deliveredQty = Number(row.deliveredQty);
        const allOrderItemsDelivered = row.order.items.every(
          (i) => Number(i.deliveredQty) >= Number(i.quantity),
        );
        const computedStage: OrderProcessingStage =
          row.processingStage === 'ISSUE_AFTER_DELIVERY'
            ? 'ISSUE_AFTER_DELIVERY'
            : deliveredQty >= orderedQty
              ? 'DELIVERED'
              : readyQty >= orderedQty
                ? 'READY_FOR_DELIVERY'
                : (row.processingStage as OrderProcessingStage);

        return {
          id: row.id,
          orderId: row.orderId,
          orderNumber: row.order.orderNumber,
          factoryName: row.order.company.name,
          orderStatus: row.order.status,
          deliveryDate: row.order.deliveryDate
            ? row.order.deliveryDate.toISOString()
            : null,
          itemName: row.itemName,
          color: row.color,
          measurement: row.measurement,
          hsCode: row.hsCode,
          uom: row.uom as TrimUom,
          orderedQty,
          readyQty,
          deliveredQty,
          inStockQty: stockByName.get(row.itemName.trim().toLowerCase()) ?? 0,
          stage: computedStage,
          canCompleteOrder:
            allOrderItemsDelivered && row.order.status !== 'COMPLETED',
        };
      }),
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

  async routeToProduction(
    itemId: string,
    dto: RouteToProductionDto,
    actorId: string,
  ): Promise<{ jobNumber: string }> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.salesOrderItem.findUnique({
        where: { id: itemId },
        include: { order: true },
      });
      if (!item) {
        throw new NotFoundException('Order item not found.');
      }

      const remaining = Math.max(
        0,
        Number(item.quantity) - Number(item.readyQty),
      );
      if (remaining <= 0) {
        throw new BadRequestException('Order item is already 100% ready.');
      }

      const year = new Date().getFullYear();
      const seq = (await tx.productionOrder.count()) + 1;
      const jobNumber = `JOB-${year}-${String(seq).padStart(4, '0')}`;

      await tx.productionOrder.create({
        data: {
          jobNumber,
          salesOrderItemId: item.id,
          itemName: item.itemName,
          color: item.color,
          measurement: item.measurement,
          uom: item.uom,
          department: dto.department.trim(),
          machineName: dto.machineName?.trim() || null,
          targetQty: remaining,
          targetDate: dto.targetDate
            ? new Date(dto.targetDate)
            : item.order.deliveryDate,
          createdById: actorId,
        },
      });

      await tx.salesOrderItem.update({
        where: { id: item.id },
        data: { processingStage: 'PRODUCTION_RUNNING' },
      });

      if (item.order.status === 'APPROVED') {
        await tx.salesOrder.update({
          where: { id: item.orderId },
          data: { status: 'IN_PROGRESS' },
        });
      }

      return { jobNumber };
    });
  }

  async routeToPurchase(
    itemId: string,
    dto: RouteToPurchaseDto,
    actorId: string,
  ): Promise<{ poNumber: string }> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.salesOrderItem.findUnique({
        where: { id: itemId },
        include: { order: true },
      });
      if (!item) {
        throw new NotFoundException('Order item not found.');
      }

      const remaining = Math.max(
        0,
        Number(item.quantity) - Number(item.readyQty),
      );
      if (remaining <= 0) {
        throw new BadRequestException('Order item is already 100% ready.');
      }

      const year = new Date().getFullYear();
      const seq = (await tx.purchaseOrder.count()) + 1;
      const poNumber = `PO-${year}-${String(seq).padStart(4, '0')}`;
      const lineTotal = Number((remaining * dto.unitPrice).toFixed(2));

      await tx.purchaseOrder.create({
        data: {
          poNumber,
          kind: 'FINISHED_ITEM',
          supplierId: dto.supplierId,
          currency: (dto.currency ?? 'BDT') as CurrencyCode,
          status: 'PENDING',
          expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
          totalAmount: lineTotal,
          notes: `Routed from ${item.order.orderNumber}`,
          createdById: actorId,
          items: {
            create: [
              {
                itemCatalogueId: item.itemCatalogueId,
                itemName: item.itemName,
                color: item.color,
                uom: item.uom,
                quantityOrdered: remaining,
                unitPrice: dto.unitPrice,
                lineTotal,
              },
            ],
          },
        },
      });

      await tx.salesOrderItem.update({
        where: { id: item.id },
        data: { processingStage: 'PURCHASE_PROCESSING' },
      });

      if (item.order.status === 'APPROVED') {
        await tx.salesOrder.update({
          where: { id: item.orderId },
          data: { status: 'IN_PROGRESS' },
        });
      }

      return { poNumber };
    });
  }

  async allocateFromInventory(
    itemId: string,
    dto: AllocateInventoryDto,
  ): Promise<{ allocated: number }> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.salesOrderItem.findUnique({
        where: { id: itemId },
        include: { order: true },
      });
      if (!item) {
        throw new NotFoundException('Order item not found.');
      }

      const remaining = Math.max(
        0,
        Number(item.quantity) - Number(item.readyQty),
      );
      if (dto.quantity > remaining + 0.0001) {
        throw new BadRequestException(
          `Allocation (${dto.quantity}) exceeds remaining needed (${remaining}).`,
        );
      }

      const stock = await tx.finishedGoodsStock.findFirst({
        where: {
          itemName: { equals: item.itemName, mode: 'insensitive' },
          quantityOnHand: { gte: dto.quantity },
        },
      });
      if (!stock) {
        throw new BadRequestException(
          `Insufficient finished goods stock for ${item.itemName}.`,
        );
      }

      await tx.finishedGoodsStock.update({
        where: { id: stock.id },
        data: { quantityOnHand: { decrement: dto.quantity } },
      });

      const nextReady = Number((Number(item.readyQty) + dto.quantity).toFixed(2));
      await tx.salesOrderItem.update({
        where: { id: item.id },
        data: {
          readyQty: nextReady,
          processingStage:
            nextReady >= Number(item.quantity)
              ? 'READY_FOR_DELIVERY'
              : item.processingStage,
        },
      });

      if (item.order.status === 'APPROVED') {
        await tx.salesOrder.update({
          where: { id: item.orderId },
          data: { status: 'IN_PROGRESS' },
        });
      }

      return { allocated: dto.quantity };
    });
  }

  async completeOrder(
    orderId: string,
    actorId: string,
  ): Promise<{ completed: true }> {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id: orderId, deletedAt: null },
      include: { items: true },
    });
    if (!order) {
      throw new NotFoundException('Sales order not found.');
    }

    await this.prisma.$transaction([
      this.prisma.salesOrder.update({
        where: { id: orderId },
        data: { status: 'COMPLETED' },
      }),
      this.prisma.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: order.status,
          toStatus: 'COMPLETED',
          note: 'Order completed — moved to Accounts',
          actorId,
        },
      }),
    ]);

    return { completed: true };
  }
}
