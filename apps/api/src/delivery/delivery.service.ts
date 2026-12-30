import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  DeliveryChallanRecord,
  DeliveryStatus,
  PaginatedResult,
  TrimUom,
} from '@expotrims/shared-types';
import type {
  DeliveryStatus as PrismaDeliveryStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateDeliveryChallanDto,
  MarkChallanDeliveredDto,
} from './dto/delivery.dto';

export interface ListDeliveryQuery {
  page?: number;
  limit?: number;
  status?: DeliveryStatus;
  search?: string;
}

const CHALLAN_INCLUDE = {
  company: { select: { id: true, name: true, address: true } },
  items: {
    include: {
      salesOrderItem: {
        include: {
          order: { select: { orderNumber: true } },
        },
      },
    },
  },
} satisfies Prisma.DeliveryChallanInclude;

type ChallanWithRelations = Prisma.DeliveryChallanGetPayload<{
  include: typeof CHALLAN_INCLUDE;
}>;

@Injectable()
export class DeliveryService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListDeliveryQuery,
  ): Promise<PaginatedResult<DeliveryChallanRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.DeliveryChallanWhereInput = {
      ...(query.status ? { status: query.status as PrismaDeliveryStatus } : {}),
      ...(search
        ? {
            OR: [
              { challanNumber: { contains: search, mode: 'insensitive' } },
              { gatePassNumber: { contains: search, mode: 'insensitive' } },
              { company: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.deliveryChallan.count({ where }),
      this.prisma.deliveryChallan.findMany({
        where,
        include: CHALLAN_INCLUDE,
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

  async findById(id: string): Promise<DeliveryChallanRecord> {
    const challan = await this.prisma.deliveryChallan.findUnique({
      where: { id },
      include: CHALLAN_INCLUDE,
    });
    if (!challan) {
      throw new NotFoundException('Delivery challan not found.');
    }
    return this.toRecord(challan);
  }

  async create(
    dto: CreateDeliveryChallanDto,
    actorId: string,
  ): Promise<DeliveryChallanRecord> {
    const created = await this.prisma.$transaction(async (tx) => {
      const orderIds = new Set<string>();

      for (const item of dto.items) {
        const orderItem = await tx.salesOrderItem.findUnique({
          where: { id: item.salesOrderItemId },
          include: { order: { select: { id: true, companyId: true } } },
        });
        if (!orderItem || orderItem.order.companyId !== dto.companyId) {
          throw new BadRequestException(
            'All delivered items must belong to the selected buyer company.',
          );
        }

        const remaining =
          Number(orderItem.quantity) - Number(orderItem.deliveredQty);
        if (item.quantityDelivered > remaining + 0.0001) {
          throw new BadRequestException(
            `Delivery qty (${item.quantityDelivered}) exceeds remaining (${remaining}) for ${orderItem.itemName}.`,
          );
        }

        orderIds.add(orderItem.order.id);
        await tx.salesOrderItem.update({
          where: { id: orderItem.id },
          data: { deliveredQty: { increment: item.quantityDelivered } },
        });
      }

      const year = new Date().getFullYear();
      const seq = (await tx.deliveryChallan.count()) + 1;
      const challanNumber = `CHL-${year}-${String(seq).padStart(4, '0')}`;
      const gatePassNumber = `GP-${year}-${String(seq).padStart(4, '0')}`;

      const challan = await tx.deliveryChallan.create({
        data: {
          challanNumber,
          gatePassNumber,
          companyId: dto.companyId,
          vehicleNumber: dto.vehicleNumber ?? null,
          driverName: dto.driverName ?? null,
          driverPhone: dto.driverPhone ?? null,
          note: dto.note ?? null,
          createdById: actorId,
          items: {
            create: dto.items.map((item) => ({
              salesOrderItemId: item.salesOrderItemId,
              quantityDelivered: item.quantityDelivered,
            })),
          },
        },
        include: CHALLAN_INCLUDE,
      });

      for (const orderId of orderIds) {
        const lines = await tx.salesOrderItem.findMany({ where: { orderId } });
        const allDelivered = lines.every(
          (line) => Number(line.deliveredQty) >= Number(line.quantity),
        );
        await tx.salesOrder.update({
          where: { id: orderId },
          data: { status: allDelivered ? 'COMPLETED' : 'IN_PROGRESS' },
        });
      }

      return challan;
    });

    return this.toRecord(created);
  }

  async markDelivered(
    id: string,
    dto?: MarkChallanDeliveredDto,
  ): Promise<DeliveryChallanRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.deliveryChallan.findUnique({
        where: { id },
        include: CHALLAN_INCLUDE,
      });
      if (!existing) {
        throw new NotFoundException('Delivery challan not found.');
      }

      const rejectionMap = new Map<string, number>();
      for (const entry of dto?.rejections ?? []) {
        if (entry.rejectedQty > 0) {
          rejectionMap.set(entry.challanItemId, entry.rejectedQty);
        }
      }

      for (const item of existing.items) {
        const rejected = rejectionMap.get(item.id) ?? 0;
        if (rejected <= 0) continue;
        const sent = Number(item.quantityDelivered);
        if (rejected > sent + 0.0001) {
          throw new BadRequestException(
            `Rejected qty (${rejected}) cannot exceed sent qty (${sent}) for ${item.salesOrderItem.itemName}.`,
          );
        }

        await tx.salesOrderItem.update({
          where: { id: item.salesOrderItemId },
          data: {
            deliveredQty: { decrement: rejected },
            processingStage: 'ISSUE_AFTER_DELIVERY',
          },
        });

        await tx.wastageEntry.create({
          data: {
            itemName: item.salesOrderItem.itemName,
            color: item.salesOrderItem.color,
            uom: item.salesOrderItem.uom,
            quantityAvailable: rejected,
            note: `Rejected on Challan ${existing.challanNumber}`,
          },
        });
      }

      return tx.deliveryChallan.update({
        where: { id },
        data: {
          status: 'DELIVERED',
          receivedAt: new Date(),
        },
        include: CHALLAN_INCLUDE,
      });
    });

    return this.toRecord(updated);
  }

  private toRecord(row: ChallanWithRelations): DeliveryChallanRecord {
    return {
      id: row.id,
      challanNumber: row.challanNumber,
      gatePassNumber: row.gatePassNumber,
      companyId: row.companyId,
      companyName: row.company.name,
      companyAddress: row.company.address,
      vehicleNumber: row.vehicleNumber,
      driverName: row.driverName,
      driverPhone: row.driverPhone,
      status: row.status as DeliveryStatus,
      isBilled: row.isBilled,
      dispatchedAt: row.dispatchedAt.toISOString(),
      receivedAt: row.receivedAt ? row.receivedAt.toISOString() : null,
      note: row.note,
      items: row.items.map((item) => ({
        id: item.id,
        salesOrderItemId: item.salesOrderItemId,
        orderNumber: item.salesOrderItem.order.orderNumber,
        itemName: item.salesOrderItem.itemName,
        color: item.salesOrderItem.color,
        measurement: item.salesOrderItem.measurement,
        uom: item.salesOrderItem.uom as TrimUom,
        quantityDelivered: Number(item.quantityDelivered),
      })),
      createdAt: row.createdAt.toISOString(),
    };
  }
}
