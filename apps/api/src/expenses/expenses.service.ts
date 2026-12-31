import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Currency,
  ExpenseAnalyticsResponse,
  ExpenseCategory,
  ExpenseLineItem,
  ExpenseRecord,
  PaginatedResult,
} from '@expotrims/shared-types';
import type {
  CurrencyCode,
  ExpenseCategory as PrismaExpenseCategory,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateExpenseDto } from './dto/expenses.dto';

export interface ListExpensesQuery {
  page?: number;
  limit?: number;
  category?: ExpenseCategory;
  month?: string;
  search?: string;
}

const EXPENSE_INCLUDE = {
  bankAccount: { select: { id: true, name: true } },
} satisfies Prisma.ExpenseInclude;

type ExpenseWithAccount = Prisma.ExpenseGetPayload<{
  include: typeof EXPENSE_INCLUDE;
}>;

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListExpensesQuery): Promise<PaginatedResult<ExpenseRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();
    const dateRange = query.month ? this.parseMonthRange(query.month) : null;

    const where: Prisma.ExpenseWhereInput = {
      deletedAt: null,
      ...(query.category
        ? { category: query.category as PrismaExpenseCategory }
        : {}),
      ...(dateRange
        ? { expenseDate: { gte: dateRange.start, lt: dateRange.end } }
        : {}),
      ...(search
        ? {
            OR: [
              { expenseNumber: { contains: search, mode: 'insensitive' } },
              { title: { contains: search, mode: 'insensitive' } },
              { reference: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.expense.count({ where }),
      this.prisma.expense.findMany({
        where,
        include: EXPENSE_INCLUDE,
        orderBy: { expenseDate: 'desc' },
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

  async getMonthlyAnalytics(month?: string): Promise<ExpenseAnalyticsResponse> {
    const targetMonth = month ?? this.currentMonthKey();
    const range = this.parseMonthRange(targetMonth);

    const rows = await this.prisma.expense.findMany({
      where: {
        deletedAt: null,
        expenseDate: { gte: range.start, lt: range.end },
      },
    });

    let totalBdt = 0;
    let totalUsd = 0;
    const byCategory = new Map<ExpenseCategory, { total: number; count: number }>();

    for (const row of rows) {
      const amt = Number(row.amount);
      if (row.currency === 'BDT') {
        totalBdt = Number((totalBdt + amt).toFixed(2));
      } else {
        totalUsd = Number((totalUsd + amt).toFixed(2));
      }
      const cat = row.category as ExpenseCategory;
      const prev = byCategory.get(cat) ?? { total: 0, count: 0 };
      byCategory.set(cat, {
        total: Number((prev.total + amt).toFixed(2)),
        count: prev.count + 1,
      });
    }

    const grandTotal = totalBdt + totalUsd;
    const breakdown = Array.from(byCategory.entries())
      .map(([category, stats]) => ({
        category,
        totalAmount: stats.total,
        count: stats.count,
        percentage:
          grandTotal > 0 ? Number(((stats.total / grandTotal) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    return {
      month: targetMonth,
      totalBdt,
      totalUsd,
      entryCount: rows.length,
      breakdown,
    };
  }

  async findById(id: string): Promise<ExpenseRecord> {
    const row = await this.prisma.expense.findFirst({
      where: { id, deletedAt: null },
      include: EXPENSE_INCLUDE,
    });
    if (!row) {
      throw new NotFoundException('Expense voucher not found.');
    }
    return this.toRecord(row);
  }

  async create(dto: CreateExpenseDto, actorId: string): Promise<ExpenseRecord> {
    const currency = dto.currency ?? 'BDT';

    const created = await this.prisma.$transaction(async (tx) => {
      if (dto.bankAccountId) {
        const account = await tx.bankAccount.findFirst({
          where: { id: dto.bankAccountId, deletedAt: null, isActive: true },
        });
        if (!account) {
          throw new NotFoundException('Payment account not found.');
        }
        if (account.currency !== currency) {
          throw new BadRequestException(
            `Account currency (${account.currency}) must match expense currency (${currency}).`,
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

        await tx.bankAccount.update({
          where: { id: account.id },
          data: { currentBalance: { decrement: dto.amount } },
        });
      }

      const year = new Date().getFullYear();
      const seq = (await tx.expense.count()) + 1;
      const expenseNumber = `EXP-${year}-${String(seq).padStart(4, '0')}`;

      return tx.expense.create({
        data: {
          expenseNumber,
          category: dto.category as PrismaExpenseCategory,
          title: dto.title.trim(),
          expenseDate: dto.expenseDate ? new Date(dto.expenseDate) : new Date(),
          currency: currency as CurrencyCode,
          amount: dto.amount,
          bankAccountId: dto.bankAccountId ?? null,
          reference: dto.reference?.trim() || null,
          boughtFrom: dto.boughtFrom?.trim() || null,
          submittedBy: dto.submittedBy?.trim() || null,
          designation: dto.designation?.trim() || null,
          advanceFrom: dto.advanceFrom?.trim() || null,
          advanceAmount: dto.advanceAmount ?? 0,
          lineItems: (dto.lineItems ?? []) as unknown as Prisma.InputJsonValue,
          notes: dto.notes?.trim() || null,
          createdById: actorId,
        },
        include: EXPENSE_INCLUDE,
      });
    });

    return this.toRecord(created);
  }

  async delete(id: string): Promise<{ deleted: true }> {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.expense.findFirst({
        where: { id, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException('Expense entry not found.');
      }

      if (existing.bankAccountId) {
        await tx.bankAccount.update({
          where: { id: existing.bankAccountId },
          data: { currentBalance: { increment: Number(existing.amount) } },
        });
      }

      await tx.expense.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    });

    return { deleted: true };
  }

  private currentMonthKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  private parseMonthRange(monthKey: string): { start: Date; end: Date } {
    const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
    if (!match) {
      throw new BadRequestException('Month must follow YYYY-MM format.');
    }
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const start = new Date(Date.UTC(year, monthIndex, 1));
    const end = new Date(Date.UTC(year, monthIndex + 1, 1));
    return { start, end };
  }

  private toRecord(row: ExpenseWithAccount): ExpenseRecord {
    const parsedItems = Array.isArray(row.lineItems)
      ? (row.lineItems as unknown as ExpenseLineItem[])
      : [];

    return {
      id: row.id,
      expenseNumber: row.expenseNumber,
      category: row.category as ExpenseCategory,
      title: row.title,
      expenseDate: row.expenseDate.toISOString(),
      currency: row.currency as Currency,
      amount: Number(row.amount),
      bankAccountId: row.bankAccountId,
      bankAccountName: row.bankAccount?.name ?? null,
      reference: row.reference,
      boughtFrom: row.boughtFrom,
      submittedBy: row.submittedBy,
      designation: row.designation,
      advanceFrom: row.advanceFrom,
      advanceAmount: Number(row.advanceAmount),
      lineItems: parsedItems,
      notes: row.notes,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
