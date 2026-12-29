import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  BillStatus,
  BuyerBillRecord,
  PaginatedResult,
  UnbilledChallanOption,
} from '@expotrims/shared-types';
import type {
  BillStatus as PrismaBillStatus,
  BillType as PrismaBillType,
  CurrencyCode,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BILL_INCLUDE, mapBuyerBill } from './bills.mapper';
import type {
  CreateBuyerBillDto,
  RecordBillPaymentDto,
} from './dto/bills.dto';

export interface ListBillsQuery {
  page?: number;
  limit?: number;
  status?: BillStatus;
  companyId?: string;
  lcId?: string;
  search?: string;
}

@Injectable()
export class BillsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListBillsQuery): Promise<PaginatedResult<BuyerBillRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.BuyerBillWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaBillStatus } : {}),
      ...(query.companyId ? { companyId: query.companyId } : {}),
      ...(query.lcId ? { lcId: query.lcId } : {}),
      ...(search
        ? {
            OR: [
              { billNumber: { contains: search, mode: 'insensitive' } },
              { company: { name: { contains: search, mode: 'insensitive' } } },
              { lc: { lcNumber: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.buyerBill.count({ where }),
      this.prisma.buyerBill.findMany({
        where,
        include: BILL_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map(mapBuyerBill),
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

  async findById(id: string): Promise<BuyerBillRecord> {
    const bill = await this.prisma.buyerBill.findFirst({
      where: { id, deletedAt: null },
      include: BILL_INCLUDE,
    });
    if (!bill) {
      throw new NotFoundException('Buyer bill not found.');
    }
    return mapBuyerBill(bill);
  }

  async listUnbilledChallans(
    companyId?: string,
  ): Promise<UnbilledChallanOption[]> {
    const challans = await this.prisma.deliveryChallan.findMany({
      where: {
        status: 'DELIVERED',
        isBilled: false,
        ...(companyId ? { companyId } : {}),
      },
      include: {
        company: { select: { name: true } },
        items: {
          include: {
            salesOrderItem: { select: { rateUsd: true } },
          },
        },
      },
      orderBy: { dispatchedAt: 'desc' },
    });

    return challans.map((challan) => {
      const estimatedAmountUsd = Number(
        challan.items
          .reduce(
            (sum, item) =>
              sum +
              Number(item.quantityDelivered) *
                Number(item.salesOrderItem.rateUsd),
            0,
          )
          .toFixed(2),
      );
      return {
        id: challan.id,
        challanNumber: challan.challanNumber,
        gatePassNumber: challan.gatePassNumber,
        companyId: challan.companyId,
        companyName: challan.company.name,
        dispatchedAt: challan.dispatchedAt.toISOString(),
        estimatedAmountUsd,
        itemCount: challan.items.length,
      };
    });
  }

  async create(
    dto: CreateBuyerBillDto,
    actorId: string,
  ): Promise<BuyerBillRecord> {
    const uniqueChallanIds = Array.from(new Set(dto.challanIds));
    const currency = dto.currency ?? 'USD';

    if (currency === 'BDT' && !dto.exchangeRateBdt) {
      throw new BadRequestException(
        'Exchange rate (BDT per USD) is required when billing in BDT.',
      );
    }

    const created = await this.prisma.$transaction(async (tx) => {
      if (dto.lcId) {
        const lc = await tx.letterOfCredit.findFirst({
          where: { id: dto.lcId, companyId: dto.companyId, deletedAt: null },
        });
        if (!lc) {
          throw new BadRequestException(
            'Selected L/C must exist and belong to the chosen buyer company.',
          );
        }
      }

      const challans = await tx.deliveryChallan.findMany({
        where: {
          id: { in: uniqueChallanIds },
          companyId: dto.companyId,
        },
        include: {
          items: {
            include: {
              salesOrderItem: { select: { rateUsd: true } },
            },
          },
        },
      });

      if (challans.length !== uniqueChallanIds.length) {
        throw new BadRequestException(
          'All selected challans must exist and belong to the chosen buyer company.',
        );
      }

      for (const challan of challans) {
        if (challan.status !== 'DELIVERED') {
          throw new BadRequestException(
            `Challan ${challan.challanNumber} must be marked DELIVERED before billing.`,
          );
        }
        if (challan.isBilled) {
          throw new BadRequestException(
            `Challan ${challan.challanNumber} has already been billed.`,
          );
        }
      }

      const rateMultiplier = currency === 'BDT' ? (dto.exchangeRateBdt ?? 1) : 1;
      const challanAmounts = challans.map((challan) => {
        const usdTotal = challan.items.reduce(
          (sum, item) =>
            sum +
            Number(item.quantityDelivered) * Number(item.salesOrderItem.rateUsd),
          0,
        );
        return {
          challanId: challan.id,
          amount: Number((usdTotal * rateMultiplier).toFixed(2)),
        };
      });

      const totalAmount = Number(
        challanAmounts.reduce((sum, entry) => sum + entry.amount, 0).toFixed(2),
      );

      const org = await tx.organization.findFirst({
        select: { billPrefix: true },
      });
      const prefix = `${org?.billPrefix ?? 'BILL'}-${new Date().getFullYear()}-`;
      const seq =
        (await tx.buyerBill.count({
          where: { billNumber: { startsWith: prefix } },
        })) + 1;
      const billNumber = `${prefix}${String(seq).padStart(4, '0')}`;

      const bill = await tx.buyerBill.create({
        data: {
          billNumber,
          companyId: dto.companyId,
          lcId: dto.lcId ?? null,
          billType: dto.billType as PrismaBillType,
          billDate: dto.billDate ? new Date(dto.billDate) : new Date(),
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
          currency: currency as CurrencyCode,
          exchangeRateBdt: currency === 'BDT' ? dto.exchangeRateBdt ?? null : null,
          totalAmount,
          notes: dto.notes?.trim() || null,
          createdById: actorId,
          challanLinks: {
            create: challanAmounts,
          },
        },
        include: BILL_INCLUDE,
      });

      await tx.deliveryChallan.updateMany({
        where: { id: { in: uniqueChallanIds } },
        data: { isBilled: true },
      });

      return bill;
    });

    return mapBuyerBill(created);
  }

  async recordPayment(
    id: string,
    dto: RecordBillPaymentDto,
    actorId: string,
  ): Promise<BuyerBillRecord> {
    const bankCharge = dto.bankCharge ?? 0;
    if (bankCharge >= dto.amount) {
      throw new BadRequestException(
        'Bank charge cannot be greater than or equal to the payment amount.',
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const bill = await tx.buyerBill.findFirst({
        where: { id, deletedAt: null },
      });
      if (!bill) {
        throw new NotFoundException('Buyer bill not found.');
      }
      if (bill.status === 'CANCELLED') {
        throw new BadRequestException('Cannot record payment on a cancelled bill.');
      }

      const dueAmount = Number(bill.totalAmount) - Number(bill.paidAmount);
      if (dto.amount > dueAmount + 0.01) {
        throw new BadRequestException(
          `Payment (${dto.amount}) exceeds due amount (${dueAmount.toFixed(2)}).`,
        );
      }

      const account = await tx.bankAccount.findFirst({
        where: { id: dto.bankAccountId, deletedAt: null, isActive: true },
      });
      if (!account) {
        throw new NotFoundException('Receiving financial account not found.');
      }
      if (account.currency !== bill.currency) {
        throw new BadRequestException(
          `Account currency (${account.currency}) must match bill currency (${bill.currency}).`,
        );
      }

      await tx.buyerBillPayment.create({
        data: {
          billId: bill.id,
          bankAccountId: account.id,
          paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : new Date(),
          amount: dto.amount,
          bankCharge,
          reference: dto.reference?.trim() || null,
          note: dto.note?.trim() || null,
          recordedById: actorId,
        },
      });

      const netCredit = Number((dto.amount - bankCharge).toFixed(2));
      await tx.bankAccount.update({
        where: { id: account.id },
        data: { currentBalance: { increment: netCredit } },
      });

      const nextPaid = Number((Number(bill.paidAmount) + dto.amount).toFixed(2));
      const nextStatus: PrismaBillStatus =
        nextPaid >= Number(bill.totalAmount) - 0.01 ? 'PAID' : 'PARTIAL';

      return tx.buyerBill.update({
        where: { id: bill.id },
        data: { paidAmount: nextPaid, status: nextStatus },
        include: BILL_INCLUDE,
      });
    });

    return mapBuyerBill(updated);
  }

  async removePayment(
    billId: string,
    paymentId: string,
  ): Promise<BuyerBillRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.buyerBillPayment.findFirst({
        where: { id: paymentId, billId },
        include: { bill: true },
      });
      if (!payment) {
        throw new NotFoundException('Bill payment record not found.');
      }

      const netCredit = Number(
        (Number(payment.amount) - Number(payment.bankCharge)).toFixed(2),
      );
      await tx.bankAccount.update({
        where: { id: payment.bankAccountId },
        data: { currentBalance: { decrement: netCredit } },
      });

      await tx.buyerBillPayment.delete({ where: { id: paymentId } });

      const nextPaid = Math.max(
        0,
        Number(
          (Number(payment.bill.paidAmount) - Number(payment.amount)).toFixed(2),
        ),
      );
      const nextStatus: PrismaBillStatus =
        nextPaid <= 0 ? 'UNPAID' : 'PARTIAL';

      return tx.buyerBill.update({
        where: { id: billId },
        data: { paidAmount: nextPaid, status: nextStatus },
        include: BILL_INCLUDE,
      });
    });

    return mapBuyerBill(updated);
  }

  async cancel(id: string): Promise<BuyerBillRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const bill = await tx.buyerBill.findFirst({
        where: { id, deletedAt: null },
        include: { challanLinks: true },
      });
      if (!bill) {
        throw new NotFoundException('Buyer bill not found.');
      }
      if (Number(bill.paidAmount) > 0) {
        throw new BadRequestException(
          'Remove recorded payments before cancelling this bill.',
        );
      }

      const challanIds = bill.challanLinks.map((link) => link.challanId);
      if (challanIds.length > 0) {
        await tx.buyerBillChallan.deleteMany({ where: { billId: id } });
        await tx.deliveryChallan.updateMany({
          where: { id: { in: challanIds } },
          data: { isBilled: false },
        });
      }

      return tx.buyerBill.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: BILL_INCLUDE,
      });
    });

    return mapBuyerBill(updated);
  }
}
