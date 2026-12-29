import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { AccountsService } from './accounts.service';
import { ExpensesService } from '../expenses/expenses.service';

describe('Accounts & Expenses Services', () => {
  it('groups buyer receivables into 0-30, 31-60, 61-90, and 90+ aging buckets', async () => {
    const daysAgo = (days: number) =>
      new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const prisma = {
      buyerBill: {
        findMany: jest.fn().mockResolvedValue([
          {
            companyId: 'c-1',
            company: { id: 'c-1', name: 'Apex Apparels' },
            currency: 'USD',
            totalAmount: 1000,
            paidAmount: 200,
            billDate: daysAgo(15),
            dueDate: daysAgo(10),
          },
          {
            companyId: 'c-1',
            company: { id: 'c-1', name: 'Apex Apparels' },
            currency: 'USD',
            totalAmount: 500,
            paidAmount: 0,
            billDate: daysAgo(75),
            dueDate: daysAgo(70),
          },
        ]),
      },
    } as unknown as PrismaService;

    const service = new AccountsService(prisma);
    const result = await service.getReceivablesOverview();

    expect(result.totalOutstandingUsd).toBe(1300);
    expect(result.overdueBillCount).toBe(2);
    expect(result.rows[0]?.aging.days0to30).toBe(800);
    expect(result.rows[0]?.aging.days61to90).toBe(500);
  });

  it('rejects invalid month format in expense analytics', async () => {
    const prisma = {} as unknown as PrismaService;
    const service = new ExpensesService(prisma);

    await expect(service.getMonthlyAnalytics('2026/12')).rejects.toThrow(
      BadRequestException,
    );
  });
});
