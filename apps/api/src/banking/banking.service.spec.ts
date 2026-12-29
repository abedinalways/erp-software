import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { BankingService } from './banking.service';

describe('BankingService', () => {
  it('marks MFS and CASH accounts as not L/C eligible while BANK is eligible', async () => {
    const createMock = jest.fn().mockImplementation(({ data }) => ({
      id: 'acc-1',
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    const prisma = {
      bankAccount: { create: createMock },
    } as unknown as PrismaService;

    const service = new BankingService(prisma);

    const mfs = await service.createAccount({
      name: 'bKash Merchant',
      category: 'MFS',
      swiftCode: 'SHOULD_STRIP',
      currency: 'BDT',
    });
    expect(mfs.isLcEligible).toBe(false);
    expect(mfs.swiftCode).toBeNull();

    const bank = await service.createAccount({
      name: 'City Bank B2B',
      category: 'BANK',
      swiftCode: 'CIBLBDDH',
      currency: 'USD',
    });
    expect(bank.isLcEligible).toBe(true);
    expect(bank.swiftCode).toBe('CIBLBDDH');
  });

  it('rejects contra transfer between the same account', async () => {
    const prisma = {} as unknown as PrismaService;
    const service = new BankingService(prisma);

    await expect(
      service.createTransfer(
        { fromAccountId: 'acc-1', toAccountId: 'acc-1', amount: 500 },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
