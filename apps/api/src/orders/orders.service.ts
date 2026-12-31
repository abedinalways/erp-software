import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  PERMISSIONS,
  type OrderStatus,
  type PaginatedResult,
  type SalesOrderDetailRecord,
  type SalesOrderRecord,
} from '@expotrims/shared-types';
import type {
  OrderPriority as PrismaPriority,
  OrderStatus as PrismaOrderStatus,
  Prisma,
} from '@prisma/client';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateOrderDto, OrderTransitionDto } from './dto/order.dto';
import {
  mapOrderDetail,
  mapOrderRecord,
  ORDER_DETAIL_INCLUDE,
  ORDER_LIST_INCLUDE,
} from './orders.mapper';

export interface ListOrdersQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus;
  companyId?: string;
}

export function computeLineTotalUsd(quantity: number, rateUsd: number): number {
  return Number((quantity * rateUsd).toFixed(2));
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListOrdersQuery,
    actor: AuthenticatedRequestUser,
  ): Promise<PaginatedResult<SalesOrderRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.SalesOrderWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaOrderStatus } : {}),
      ...(query.companyId ? { companyId: query.companyId } : {}),
      ...(actor.rolePreset === 'MARKETING'
        ? {
            OR: [
              { createdById: actor.userId },
              { company: { marketingOfficerId: actor.userId } },
            ],
          }
        : {}),
      ...(search
        ? {
            AND: [
              {
                OR: [
                  { orderNumber: { contains: search, mode: 'insensitive' } },
                  { poNumber: { contains: search, mode: 'insensitive' } },
                  { styleNumber: { contains: search, mode: 'insensitive' } },
                  { endBuyer: { contains: search, mode: 'insensitive' } },
                  { company: { name: { contains: search, mode: 'insensitive' } } },
                ],
              },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.salesOrder.count({ where }),
      this.prisma.salesOrder.findMany({
        where,
        include: ORDER_LIST_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: rows.map(mapOrderRecord),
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

  async findById(
    id: string,
    actor: AuthenticatedRequestUser,
  ): Promise<SalesOrderDetailRecord> {
    const order = await this.prisma.salesOrder.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(actor.rolePreset === 'MARKETING'
          ? {
              OR: [
                { createdById: actor.userId },
                { company: { marketingOfficerId: actor.userId } },
              ],
            }
          : {}),
      },
      include: ORDER_DETAIL_INCLUDE,
    });

    if (!order) {
      throw new NotFoundException('Sales order not found.');
    }

    return mapOrderDetail(order);
  }

  async create(
    dto: CreateOrderDto,
    actor: AuthenticatedRequestUser,
  ): Promise<SalesOrderDetailRecord> {
    const company = await this.prisma.company.findFirst({
      where: { id: dto.companyId, deletedAt: null },
    });
    if (!company) {
      throw new NotFoundException('Buyer company not found.');
    }
    if (company.status === 'BLACKLISTED') {
      throw new BadRequestException(
        'Cannot create an order for a blacklisted buyer company.',
      );
    }

    const preparedItems = dto.items.map((item) => {
      const lineTotalUsd = computeLineTotalUsd(item.quantity, item.rateUsd);
      return {
        itemCatalogueId: item.itemCatalogueId ?? null,
        itemName: item.itemName,
        hsCode: item.hsCode ?? null,
        styleNumber: item.styleNumber ?? null,
        poNumber: item.poNumber ?? null,
        jobNumber: item.jobNumber ?? null,
        color: item.color ?? null,
        measurement: item.measurement ?? null,
        uom: item.uom,
        quantity: item.quantity,
        rateUsd: item.rateUsd,
        lineTotalUsd,
        sizeBreakdown: (item.sizeBreakdown ?? []) as unknown as Prisma.InputJsonValue,
      };
    });

    const totalAmountUsd = Number(
      preparedItems.reduce((sum, item) => sum + item.lineTotalUsd, 0).toFixed(2),
    );
    const initialStatus: PrismaOrderStatus = dto.submitForApproval
      ? 'PENDING_APPROVAL'
      : 'DRAFT';
    const orderNumber = await this.generateOrderNumber();

    const created = await this.prisma.salesOrder.create({
      data: {
        orderNumber,
        companyId: dto.companyId,
        contactId: dto.contactId ?? null,
        buyingHouseId: dto.buyingHouseId ?? null,
        poNumber: dto.poNumber ?? null,
        endBuyer: dto.endBuyer ?? null,
        styleNumber: dto.styleNumber ?? null,
        season: dto.season ?? null,
        jobNumber: dto.jobNumber ?? null,
        orderDate: dto.orderDate ? new Date(dto.orderDate) : new Date(),
        deliveryDate: dto.deliveryDate ? new Date(dto.deliveryDate) : null,
        priority: (dto.priority ?? 'MEDIUM') as PrismaPriority,
        status: initialStatus,
        totalAmountUsd,
        remarks: dto.remarks ?? null,
        createdById: actor.userId,
        items: { create: preparedItems },
        history: {
          create: {
            fromStatus: null,
            toStatus: initialStatus,
            note: dto.submitForApproval
              ? 'Submitted for approval'
              : 'Saved as draft',
            actorId: actor.userId,
          },
        },
      },
      include: ORDER_DETAIL_INCLUDE,
    });

    return mapOrderDetail(created);
  }

  async transitionStatus(
    id: string,
    dto: OrderTransitionDto,
    actor: AuthenticatedRequestUser,
  ): Promise<SalesOrderDetailRecord> {
    const existing = await this.findById(id, actor);
    const canApprove =
      actor.rolePreset === 'SUPER_ADMIN' ||
      actor.permissions.includes(PERMISSIONS.ORDERS_APPROVE);

    if ((dto.status === 'APPROVED' || dto.status === 'REJECTED') && !canApprove) {
      throw new ForbiddenException(
        'You do not have permission to approve or reject orders.',
      );
    }

    if (existing.status === 'COMPLETED' || existing.status === 'CANCELLED') {
      throw new BadRequestException(
        `Cannot transition an order that is already ${existing.status}.`,
      );
    }

    const updated = await this.prisma.salesOrder.update({
      where: { id },
      data: {
        status: dto.status as PrismaOrderStatus,
        history: {
          create: {
            fromStatus: existing.status as PrismaOrderStatus,
            toStatus: dto.status as PrismaOrderStatus,
            note: dto.note ?? null,
            actorId: actor.userId,
          },
        },
      },
      include: ORDER_DETAIL_INCLUDE,
    });

    return mapOrderDetail(updated);
  }

  private async generateOrderNumber(): Promise<string> {
    const org = await this.prisma.organization.findFirst({
      select: { orderPrefix: true },
    });
    const prefix = `${org?.orderPrefix ?? 'ORD'}-${new Date().getFullYear()}-`;
    const count = await this.prisma.salesOrder.count({
      where: { orderNumber: { startsWith: prefix } },
    });
    return `${prefix}${String(count + 1).padStart(4, '0')}`;
  }
}
