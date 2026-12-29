import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  PaginatedResult,
  ProductionOrderRecord,
  ProductionStatus,
  TrimUom,
} from '@expotrims/shared-types';
import type {
  Prisma,
  ProductionStatus as PrismaProdStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  ConsumeProductionRmDto,
  CreateProductionOrderDto,
  RecordProductionOutputDto,
} from './dto/production.dto';

export interface ListProductionQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProductionStatus;
  department?: string;
}

const PROD_INCLUDE = {
  salesOrderItem: {
    include: {
      order: {
        select: { orderNumber: true, company: { select: { name: true } } },
      },
    },
  },
  _count: { select: { rmConsumptions: true } },
} satisfies Prisma.ProductionOrderInclude;

type ProdWithRelations = Prisma.ProductionOrderGetPayload<{
  include: typeof PROD_INCLUDE;
}>;

@Injectable()
export class ProductionService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListProductionQuery,
  ): Promise<PaginatedResult<ProductionOrderRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.ProductionOrderWhereInput = {
      ...(query.status ? { status: query.status as PrismaProdStatus } : {}),
      ...(query.department ? { department: query.department } : {}),
      ...(search
        ? {
            OR: [
              { jobNumber: { contains: search, mode: 'insensitive' } },
              { itemName: { contains: search, mode: 'insensitive' } },
              { machineName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.productionOrder.count({ where }),
      this.prisma.productionOrder.findMany({
        where,
        include: PROD_INCLUDE,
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
    dto: CreateProductionOrderDto,
    actorId: string,
  ): Promise<ProductionOrderRecord> {
    const jobNumber = await this.generateJobNumber();

    const created = await this.prisma.$transaction(async (tx) => {
      if (dto.salesOrderItemId) {
        const line = await tx.salesOrderItem.findUnique({
          where: { id: dto.salesOrderItemId },
          select: { orderId: true },
        });
        if (!line) {
          throw new NotFoundException('Linked sales order item not found.');
        }
        await tx.salesOrder.updateMany({
          where: { id: line.orderId, status: 'APPROVED' },
          data: { status: 'IN_PROGRESS' },
        });
      }

      return tx.productionOrder.create({
        data: {
          jobNumber,
          salesOrderItemId: dto.salesOrderItemId ?? null,
          itemName: dto.itemName,
          color: dto.color ?? null,
          measurement: dto.measurement ?? null,
          uom: dto.uom,
          department: dto.department,
          machineName: dto.machineName ?? null,
          targetQty: dto.targetQty,
          targetDate: dto.targetDate ? new Date(dto.targetDate) : null,
          createdById: actorId,
        },
        include: PROD_INCLUDE,
      });
    });

    return this.toRecord(created);
  }

  async consumeRm(
    productionOrderId: string,
    dto: ConsumeProductionRmDto,
    actorId: string,
  ): Promise<ProductionOrderRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const job = await tx.productionOrder.findUnique({
        where: { id: productionOrderId },
      });
      if (!job) {
        throw new NotFoundException('Production order not found.');
      }

      const lot = await tx.rawMaterialLot.findUnique({
        where: { id: dto.rmLotId },
      });
      if (!lot) {
        throw new NotFoundException('Raw material lot not found.');
      }

      const available = Number(lot.quantityOnHand);
      if (dto.quantity > available) {
        throw new BadRequestException(
          `Insufficient yarn in lot ${lot.color} / ${lot.dyeLot}. Available: ${available}.`,
        );
      }

      await tx.rawMaterialLot.update({
        where: { id: lot.id },
        data: { quantityOnHand: available - dto.quantity },
      });

      await tx.stockMovement.create({
        data: {
          rmLotId: lot.id,
          direction: 'OUT',
          quantity: dto.quantity,
          reason: dto.note ?? `Consumed by ${job.jobNumber}`,
          referenceCode: job.jobNumber,
          actorId,
        },
      });

      await tx.productionRmConsumption.create({
        data: {
          productionOrderId: job.id,
          rmLotId: lot.id,
          quantity: dto.quantity,
          note: dto.note ?? null,
          actorId,
        },
      });

      return tx.productionOrder.update({
        where: { id: job.id },
        data: {
          status: job.status === 'QUEUED' ? 'IN_PRODUCTION' : job.status,
        },
        include: PROD_INCLUDE,
      });
    });

    return this.toRecord(updated);
  }

  async recordOutput(
    productionOrderId: string,
    dto: RecordProductionOutputDto,
  ): Promise<ProductionOrderRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const job = await tx.productionOrder.findUnique({
        where: { id: productionOrderId },
      });
      if (!job) {
        throw new NotFoundException('Production order not found.');
      }

      const nextGood = Number(job.goodQty) + dto.goodQty;
      const addedReject = dto.rejectedQty ?? 0;
      const nextRejected = Number(job.rejectedQty) + addedReject;
      const target = Number(job.targetQty);

      const derivedStatus: PrismaProdStatus =
        (dto.status as PrismaProdStatus | undefined) ??
        (nextGood >= target ? 'COMPLETED' : 'PARTIAL_COMPLETED');

      if (dto.goodQty > 0) {
        if (job.salesOrderItemId) {
          await tx.salesOrderItem.update({
            where: { id: job.salesOrderItemId },
            data: { readyQty: { increment: dto.goodQty } },
          });
        } else {
          const existingFg = await tx.finishedGoodsStock.findFirst({
            where: {
              itemName: job.itemName,
              color: job.color,
              uom: job.uom,
            },
          });
          if (existingFg) {
            await tx.finishedGoodsStock.update({
              where: { id: existingFg.id },
              data: { quantityOnHand: { increment: dto.goodQty } },
            });
          } else {
            await tx.finishedGoodsStock.create({
              data: {
                itemName: job.itemName,
                color: job.color,
                measurement: job.measurement,
                uom: job.uom,
                quantityOnHand: dto.goodQty,
              },
            });
          }
        }
      }

      if (dto.logRejectionToWastage && addedReject > 0) {
        await tx.wastageEntry.create({
          data: {
            itemName: `${job.itemName} (QC Reject)`,
            color: job.color,
            uom: job.uom,
            quantityAvailable: addedReject,
            note: `From ${job.jobNumber}`,
          },
        });
      }

      return tx.productionOrder.update({
        where: { id: job.id },
        data: {
          goodQty: nextGood,
          rejectedQty: nextRejected,
          status: derivedStatus,
        },
        include: PROD_INCLUDE,
      });
    });

    return this.toRecord(updated);
  }

  private async generateJobNumber(): Promise<string> {
    const prefix = `PRD-${new Date().getFullYear()}-`;
    const count = await this.prisma.productionOrder.count({
      where: { jobNumber: { startsWith: prefix } },
    });
    return `${prefix}${String(count + 1).padStart(4, '0')}`;
  }

  private toRecord(row: ProdWithRelations): ProductionOrderRecord {
    return {
      id: row.id,
      jobNumber: row.jobNumber,
      salesOrderItemId: row.salesOrderItemId,
      orderNumber: row.salesOrderItem?.order.orderNumber ?? null,
      companyName: row.salesOrderItem?.order.company.name ?? null,
      itemName: row.itemName,
      color: row.color,
      measurement: row.measurement,
      uom: row.uom as TrimUom,
      department: row.department,
      machineName: row.machineName,
      targetQty: Number(row.targetQty),
      goodQty: Number(row.goodQty),
      rejectedQty: Number(row.rejectedQty),
      status: row.status as ProductionStatus,
      targetDate: row.targetDate ? row.targetDate.toISOString() : null,
      rmConsumedCount: row._count.rmConsumptions,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
