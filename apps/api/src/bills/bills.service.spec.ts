import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { BillsService } from './bills.service';

describe('BillsService', () => {
  it('requires exchange rate when creating a BDT buyer bill', async () => {
    const prisma = {} as unknown as PrismaService;
    const service = new BillsService(prisma);

    await expect(
      service.create(
        {
          companyId: 'comp-1',
          billType: 'CASH_INVOICE',
          currency: 'BDT',
          challanIds: ['chl-1'],
        },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects payment when bank charge is greater than or equal to payment amount', async () => {
    const prisma = {} as unknown as PrismaService;
    const service = new BillsService(prisma);

    await expect(
      service.recordPayment(
        'bill-1',
        { bankAccountId: 'acc-1', amount: 100, bankCharge: 100 },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
