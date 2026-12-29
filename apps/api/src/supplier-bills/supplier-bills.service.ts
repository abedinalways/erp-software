import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  BillStatus,
  Currency,
  PaginatedResult,
  SupplierBillRecord,
  UnbilledGrnOption,
} from '@expotrims/shared-types';
import type {
  BillStatus as PrismaBillStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateSupplierBillDto,
  RecordSupplierPaymentDto,
} from './dto/supplier-bills.dto';
import {
  mapSupplierBill,
  SUPPLIER_BILL_INCLUDE,
} from './supplier-bills.mapper';

export interface ListSupplierBillsQuery {
  page?: number;
  limit?: number;
  status?: BillStatus;
  supplierId?: string;
  search?: string;
}

@Injectable()
export class SupplierBillsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListSupplierBillsQuery,
  ): Promise<PaginatedResult<SupplierBillRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.SupplierBillWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaBillStatus } : {}),
      ...(query.supplierId ? { supplierId: query.supplierId } : {}),
      ...(search
        ? {
            OR: [
              { billNumber: { contains: search, mode: 'insensitive' } },
              { supplierInvoiceNo: { contains: search, mode: 'insensitive' } },
              { supplier: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.supplierBill.count({ where }),
      this.prisma.supplierBill.findMany({
        where,
        include: SUPPLIER_BILL_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map(mapSupplierBill),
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

  async listUnbilledGrns(supplierId?: string): Promise<UnbilledGrnOption[]> {
    const grns = await this.prisma.goodsReceipt.findMany({
      where: {
        isBilled: false,
        ...(supplierId ? { purchaseOrder: { supplierId } } : {}),
      },
      include: {
        purchaseOrder: {
          select: {
            poNumber: true,
            supplierId: true,
            supplier: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return grns.map((grn) => ({
      id: grn.id,
      grnNumber: grn.grnNumber,
      poNumber: grn.purchaseOrder.poNumber,
      supplierId: grn.purchaseOrder.supplierId,
      supplierName: grn.purchaseOrder.supplier.name,
      currency: grn.currency as Currency,
      receivedAmount: Number(grn.receivedAmount),
      createdAt: grn.createdAt.toISOString(),
    }));
  }

  async create(
    dto: CreateSupplierBillDto,
    actorId: string,
  ): Promise<SupplierBillRecord> {
    const uniqueGrnIds = Array.from(new Set(dto.goodsReceiptIds));

    const created = await this.prisma.$transaction(async (tx) => {
      const grns = await tx.goodsReceipt.findMany({
        where: {
          id: { in: uniqueGrnIds },
          purchaseOrder: { supplierId: dto.supplierId },
        },
      });

      if (grns.length !== uniqueGrnIds.length) {
        throw new BadRequestException(
          'All selected GRNs must exist and belong to the chosen supplier.',
        );
      }

      const firstGrn = grns[0];
      if (!firstGrn) {
        throw new BadRequestException('At least one GRN is required.');
      }

      for (const grn of grns) {
        if (grn.isBilled) {
          throw new BadRequestException(
            `GRN ${grn.grnNumber} has already been billed.`,
          );
        }
        if (grn.currency !== firstGrn.currency) {
          throw new BadRequestException(
            'All GRNs in a single supplier bill must share the same currency.',
          );
        }
      }

      const totalAmount = Number(
        grns
          .reduce((sum, grn) => sum + Number(grn.receivedAmount), 0)
          .toFixed(2),
      );

      const year = new Date().getFullYear();
      const seq = (await tx.supplierBill.count()) + 1;
      const billNumber = `SBILL-${year}-${String(seq).padStart(4, '0')}`;

      const bill = await tx.supplierBill.create({
        data: {
          billNumber,
          supplierId: dto.supplierId,
          supplierInvoiceNo: dto.supplierInvoiceNo?.trim() || null,
          billDate: dto.billDate ? new Date(dto.billDate) : new Date(),
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
          currency: firstGrn.currency,
          totalAmount,
          notes: dto.notes?.trim() || null,
          createdById: actorId,
          grnLinks: {
            create: grns.map((grn) => ({
              goodsReceiptId: grn.id,
              amount: Number(grn.receivedAmount),
            })),
          },
        },
        include: SUPPLIER_BILL_INCLUDE,
      });

      await tx.goodsReceipt.updateMany({
        where: { id: { in: uniqueGrnIds } },
        data: { isBilled: true },
      });

      return bill;
    });

    return mapSupplierBill(created);
  }

  async recordPayment(
    id: string,
    dto: RecordSupplierPaymentDto,
    actorId: string,
  ): Promise<SupplierBillRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const bill = await tx.supplierBill.findFirst({
        where: { id, deletedAt: null },
      });
      if (!bill) {
        throw new NotFoundException('Supplier bill not found.');
      }
      if (bill.status === 'CANCELLED') {
        throw new BadRequestException(
          'Cannot pay a cancelled supplier bill.',
        );
      }

      const dueAmount = Number(bill.totalAmount) - Number(bill.paidAmount);
      if (dto.amount > dueAmount + 0.01) {
        throw new BadRequestException(
          `Payment (${dto.amount}) exceeds supplier bill due (${dueAmount.toFixed(2)}).`,
        );
      }

      const account = await tx.bankAccount.findFirst({
        where: { id: dto.bankAccountId, deletedAt: null, isActive: true },
      });
      if (!account) {
        throw new NotFoundException('Payment account not found.');
      }
      if (account.currency !== bill.currency) {
        throw new BadRequestException(
          `Account currency (${account.currency}) must match bill currency (${bill.currency}).`,
        );
      }
      if (
        account.category !== 'OVERDRAFT' &&
        Number(account.currentBalance) < dto.amount
      ) {
        throw new BadRequestException(
          `Insufficient balance in ${account.name}.`,
        );
      }

      await tx.supplierBillPayment.create({
        data: {
          supplierBillId: bill.id,
          bankAccountId: account.id,
          paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : new Date(),
          amount: dto.amount,
          reference: dto.reference?.trim() || null,
          note: dto.note?.trim() || null,
          recordedById: actorId,
        },
      });

      await tx.bankAccount.update({
        where: { id: account.id },
        data: { currentBalance: { decrement: dto.amount } },
      });

      const nextPaid = Number((Number(bill.paidAmount) + dto.amount).toFixed(2));
      const nextStatus: PrismaBillStatus =
        nextPaid >= Number(bill.totalAmount) - 0.01 ? 'PAID' : 'PARTIAL';

      return tx.supplierBill.update({
        where: { id: bill.id },
        data: { paidAmount: nextPaid, status: nextStatus },
        include: SUPPLIER_BILL_INCLUDE,
      });
    });

    return mapSupplierBill(updated);
  }

  async cancel(id: string): Promise<SupplierBillRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const bill = await tx.supplierBill.findFirst({
        where: { id, deletedAt: null },
        include: { grnLinks: true },
      });
      if (!bill) {
        throw new NotFoundException('Supplier bill not found.');
      }
      if (Number(bill.paidAmount) > 0) {
        throw new BadRequestException(
          'Cannot cancel a supplier bill that already has payments.',
        );
      }

      const grnIds = bill.grnLinks.map((link) => link.goodsReceiptId);
      if (grnIds.length > 0) {
        await tx.supplierBillGrn.deleteMany({ where: { supplierBillId: id } });
        await tx.goodsReceipt.updateMany({
          where: { id: { in: grnIds } },
          data: { isBilled: false },
        });
      }

      return tx.supplierBill.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: SUPPLIER_BILL_INCLUDE,
      });
    });

    return mapSupplierBill(updated);
  }
}
