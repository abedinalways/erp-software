import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  AccountCategory,
  AccountTransferRecord,
  BankAccountRecord,
  Currency,
  PaginatedResult,
} from '@expotrims/shared-types';
import type {
  AccountCategory as PrismaAccountCategory,
  BankAccount,
  CurrencyCode,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateBankAccountDto,
  CreateTransferDto,
  UpdateBankAccountDto,
} from './dto/banking.dto';

export interface ListAccountsQuery {
  category?: AccountCategory;
  onlyLcEligible?: boolean;
}

export interface ListTransfersQuery {
  page?: number;
  limit?: number;
}

@Injectable()
export class BankingService {
  constructor(private readonly prisma: PrismaService) {}

  async listAccounts(query: ListAccountsQuery): Promise<BankAccountRecord[]> {
    const rows = await this.prisma.bankAccount.findMany({
      where: {
        deletedAt: null,
        ...(query.category
          ? { category: query.category as PrismaAccountCategory }
          : {}),
        ...(query.onlyLcEligible ? { isLcEligible: true, isActive: true } : {}),
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return rows.map((row) => this.toAccountRecord(row));
  }

  async createAccount(dto: CreateBankAccountDto): Promise<BankAccountRecord> {
    const isLcEligible = dto.category === 'BANK' || dto.category === 'OVERDRAFT';
    const opening = dto.openingBalance ?? 0;

    const created = await this.prisma.bankAccount.create({
      data: {
        name: dto.name.trim(),
        category: dto.category as PrismaAccountCategory,
        bankName: dto.bankName?.trim() || null,
        branchName: dto.branchName?.trim() || null,
        accountNumber: dto.accountNumber?.trim() || null,
        swiftCode: isLcEligible ? dto.swiftCode?.trim() || null : null,
        routingNumber: isLcEligible ? dto.routingNumber?.trim() || null : null,
        currency: dto.currency as CurrencyCode,
        openingBalance: opening,
        currentBalance: opening,
        isLcEligible,
      },
    });
    return this.toAccountRecord(created);
  }

  async updateAccount(
    id: string,
    dto: UpdateBankAccountDto,
  ): Promise<BankAccountRecord> {
    const existing = await this.prisma.bankAccount.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Financial account not found.');
    }

    const updated = await this.prisma.bankAccount.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.bankName !== undefined ? { bankName: dto.bankName.trim() || null } : {}),
        ...(dto.branchName !== undefined ? { branchName: dto.branchName.trim() || null } : {}),
        ...(dto.accountNumber !== undefined
          ? { accountNumber: dto.accountNumber.trim() || null }
          : {}),
        ...(dto.swiftCode !== undefined && existing.isLcEligible
          ? { swiftCode: dto.swiftCode.trim() || null }
          : {}),
        ...(dto.routingNumber !== undefined && existing.isLcEligible
          ? { routingNumber: dto.routingNumber.trim() || null }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
    return this.toAccountRecord(updated);
  }

  async deleteAccount(id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.bankAccount.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Financial account not found.');
    }
    await this.prisma.bankAccount.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { deleted: true };
  }

  async listTransfers(
    query: ListTransfersQuery,
  ): Promise<PaginatedResult<AccountTransferRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));

    const [total, rows] = await Promise.all([
      this.prisma.accountTransfer.count(),
      this.prisma.accountTransfer.findMany({
        include: {
          fromAccount: { select: { name: true } },
          toAccount: { select: { name: true } },
        },
        orderBy: { transferDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map((row) => ({
        id: row.id,
        transferNumber: row.transferNumber,
        fromAccountId: row.fromAccountId,
        fromAccountName: row.fromAccount.name,
        toAccountId: row.toAccountId,
        toAccountName: row.toAccount.name,
        amount: Number(row.amount),
        currency: row.currency as Currency,
        transferDate: row.transferDate.toISOString(),
        reference: row.reference,
        note: row.note,
        createdAt: row.createdAt.toISOString(),
      })),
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

  async createTransfer(
    dto: CreateTransferDto,
    actorId: string,
  ): Promise<AccountTransferRecord> {
    if (dto.fromAccountId === dto.toAccountId) {
      throw new BadRequestException(
        'Source and destination accounts must be different.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const [from, to] = await Promise.all([
        tx.bankAccount.findFirst({
          where: { id: dto.fromAccountId, deletedAt: null, isActive: true },
        }),
        tx.bankAccount.findFirst({
          where: { id: dto.toAccountId, deletedAt: null, isActive: true },
        }),
      ]);

      if (!from || !to) {
        throw new NotFoundException('Both source and destination accounts must exist and be active.');
      }
      if (from.currency !== to.currency) {
        throw new BadRequestException(
          `Cross-currency contra transfer is not allowed (${from.currency} to ${to.currency}).`,
        );
      }
      if (
        from.category !== 'OVERDRAFT' &&
        Number(from.currentBalance) < dto.amount
      ) {
        throw new BadRequestException(
          `Insufficient balance in ${from.name}. Available: ${Number(from.currentBalance).toFixed(2)} ${from.currency}.`,
        );
      }

      const year = new Date().getFullYear();
      const seq = (await tx.accountTransfer.count()) + 1;
      const transferNumber = `TRF-${year}-${String(seq).padStart(4, '0')}`;

      await tx.bankAccount.update({
        where: { id: from.id },
        data: { currentBalance: { decrement: dto.amount } },
      });
      await tx.bankAccount.update({
        where: { id: to.id },
        data: { currentBalance: { increment: dto.amount } },
      });

      const created = await tx.accountTransfer.create({
        data: {
          transferNumber,
          fromAccountId: from.id,
          toAccountId: to.id,
          amount: dto.amount,
          currency: from.currency,
          transferDate: dto.transferDate ? new Date(dto.transferDate) : new Date(),
          reference: dto.reference?.trim() || null,
          note: dto.note?.trim() || null,
          createdById: actorId,
        },
        include: {
          fromAccount: { select: { name: true } },
          toAccount: { select: { name: true } },
        },
      });

      return {
        id: created.id,
        transferNumber: created.transferNumber,
        fromAccountId: created.fromAccountId,
        fromAccountName: created.fromAccount.name,
        toAccountId: created.toAccountId,
        toAccountName: created.toAccount.name,
        amount: Number(created.amount),
        currency: created.currency as Currency,
        transferDate: created.transferDate.toISOString(),
        reference: created.reference,
        note: created.note,
        createdAt: created.createdAt.toISOString(),
      };
    });
  }

  private toAccountRecord(row: BankAccount): BankAccountRecord {
    return {
      id: row.id,
      name: row.name,
      category: row.category as AccountCategory,
      bankName: row.bankName,
      branchName: row.branchName,
      accountNumber: row.accountNumber,
      swiftCode: row.swiftCode,
      routingNumber: row.routingNumber,
      currency: row.currency as Currency,
      openingBalance: Number(row.openingBalance),
      currentBalance: Number(row.currentBalance),
      isLcEligible: row.isLcEligible,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
