import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  PaginatedResult,
  PiStatementRow,
  PiStatementStage,
  ProformaInvoiceDetailRecord,
  ProformaInvoiceRecord,
} from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreatePiDto } from './dto/pi.dto';
import {
  mapPiDetail,
  mapPiRecord,
  PI_DETAIL_INCLUDE,
  PI_LIST_INCLUDE,
} from './pi.mapper';

export interface ListPiQuery {
  page?: number;
  limit?: number;
  search?: string;
  companyId?: string;
}

@Injectable()
export class ProformaInvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListPiQuery,
    actor: AuthenticatedRequestUser,
  ): Promise<PaginatedResult<ProformaInvoiceRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.ProformaInvoiceWhereInput = {
      deletedAt: null,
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
                  { piNumber: { contains: search, mode: 'insensitive' } },
                  { hsCode: { contains: search, mode: 'insensitive' } },
                  { company: { name: { contains: search, mode: 'insensitive' } } },
                ],
              },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.proformaInvoice.count({ where }),
      this.prisma.proformaInvoice.findMany({
        where,
        include: PI_LIST_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: rows.map(mapPiRecord),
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

  async getStatement(): Promise<PiStatementRow[]> {
    const pis = await this.prisma.proformaInvoice.findMany({
      where: { deletedAt: null },
      include: {
        company: { select: { name: true } },
        orders: {
          include: {
            order: {
              select: {
                orderNumber: true,
                status: true,
                items: { select: { quantity: true, deliveredQty: true } },
              },
            },
          },
        },
        lcLinks: {
          include: {
            lc: {
              select: {
                lcNumber: true,
                bills: {
                  where: { deletedAt: null, status: { not: 'CANCELLED' } },
                  select: {
                    billNumber: true,
                    totalAmount: true,
                    paidAmount: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { piDate: 'desc' },
    });

    return pis.map((pi) => {
      const lcNumbers = pi.lcLinks.map((link) => link.lc.lcNumber);
      const bills = pi.lcLinks.flatMap((link) => link.lc.bills);
      const billNumbers = Array.from(new Set(bills.map((b) => b.billNumber)));
      const billedUsd = Number(
        bills.reduce((sum, b) => sum + Number(b.totalAmount), 0).toFixed(2),
      );
      const paidUsd = Number(
        bills.reduce((sum, b) => sum + Number(b.paidAmount), 0).toFixed(2),
      );
      const allDelivered =
        pi.orders.length > 0 &&
        pi.orders.every((link) =>
          link.order.items.every(
            (i) => Number(i.deliveredQty) >= Number(i.quantity),
          ),
        );

      let stage: PiStatementStage = 'PI_MADE';
      if (billedUsd > 0 && paidUsd >= billedUsd - 0.01) {
        stage = 'PAID';
      } else if (billedUsd > 0) {
        stage = 'BILLED';
      } else if (allDelivered) {
        stage = 'DELIVERED';
      } else if (lcNumbers.length > 0) {
        stage = 'LC_RECEIVED';
      }

      return {
        piId: pi.id,
        piNumber: pi.piNumber,
        piDate: pi.piDate.toISOString(),
        factoryName: pi.company.name,
        orderNumbers: pi.orders.map((link) => link.order.orderNumber),
        piValueUsd: Number(pi.piValueUsd),
        stage,
        lcNumbers,
        billNumbers,
        billedUsd,
        paidUsd,
      };
    });
  }

  async findById(id: string): Promise<ProformaInvoiceDetailRecord> {
    const pi = await this.prisma.proformaInvoice.findFirst({
      where: { id, deletedAt: null },
      include: PI_DETAIL_INCLUDE,
    });
    if (!pi) {
      throw new NotFoundException('Proforma Invoice not found.');
    }
    return mapPiDetail(pi);
  }

  async create(
    dto: CreatePiDto,
    actor: AuthenticatedRequestUser,
  ): Promise<ProformaInvoiceDetailRecord> {
    const uniqueOrderIds = Array.from(new Set(dto.orderIds));
    const orders = await this.prisma.salesOrder.findMany({
      where: {
        id: { in: uniqueOrderIds },
        companyId: dto.companyId,
        deletedAt: null,
      },
    });

    if (orders.length !== uniqueOrderIds.length) {
      throw new BadRequestException(
        'All selected orders must exist and belong to the chosen buyer company.',
      );
    }

    const unapproved = orders.find(
      (o) => o.status === 'DRAFT' || o.status === 'REJECTED' || o.status === 'CANCELLED',
    );
    if (unapproved) {
      throw new BadRequestException(
        `Order ${unapproved.orderNumber} cannot be added to a PI while in ${unapproved.status} status.`,
      );
    }

    const piNumber = dto.piNumber?.trim() || (await this.generatePiNumber());
    const duplicate = await this.prisma.proformaInvoice.findUnique({
      where: { piNumber },
    });
    if (duplicate) {
      throw new ConflictException(`PI number "${piNumber}" already exists.`);
    }

    const computedTotal = Number(
      orders.reduce((sum, o) => sum + Number(o.totalAmountUsd), 0).toFixed(2),
    );
    const piValueUsd = dto.piValueUsd ?? computedTotal;

    const created = await this.prisma.proformaInvoice.create({
      data: {
        piNumber,
        companyId: dto.companyId,
        piDate: dto.piDate ? new Date(dto.piDate) : new Date(),
        piValueUsd,
        hsCode: dto.hsCode ?? null,
        tolerancePercent: dto.tolerancePercent ?? 5,
        ourBankName: dto.ourBankName,
        ourBankSwift: dto.ourBankSwift ?? null,
        ourBankAccountNo: dto.ourBankAccountNo ?? null,
        advisingBank: dto.advisingBank,
        offerValidity: dto.offerValidity,
        packingTerms: dto.packingTerms ?? 'Export Standard Packing.',
        shipmentTerms:
          dto.shipmentTerms ?? 'Within 7 Days After Receiving L/C.',
        deliveryTerms:
          dto.deliveryTerms ?? 'Our Factory Site To Buyer Warehouse.',
        paymentTerms: dto.paymentTerms,
        documentsTerms:
          dto.documentsTerms ??
          'Beneficiary Delivery Challans Are Instruments Of Payment.',
        otherTerms: dto.otherTerms ?? null,
        createdById: actor.userId,
        orders: {
          create: uniqueOrderIds.map((orderId) => ({ orderId })),
        },
      },
      include: PI_DETAIL_INCLUDE,
    });

    return mapPiDetail(created);
  }

  private async generatePiNumber(): Promise<string> {
    const org = await this.prisma.organization.findFirst({
      select: { piPrefix: true },
    });
    const prefix = `${org?.piPrefix ?? 'PI'}-${new Date().getFullYear()}-`;
    const count = await this.prisma.proformaInvoice.count({
      where: { piNumber: { startsWith: prefix } },
    });
    return `${prefix}${String(count + 1).padStart(4, '0')}`;
  }
}
