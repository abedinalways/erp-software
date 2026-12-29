import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { LcService } from './lc.service';
import { usdAmountToWords } from './usd-words';

describe('LcService', () => {
  it('rejects non-LC-eligible beneficiary accounts like MFS or CASH', async () => {
    const prisma = {
      letterOfCredit: { findUnique: jest.fn().mockResolvedValue(null) },
      bankAccount: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'mfs-1',
          isLcEligible: false,
          isActive: true,
        }),
      },
    } as unknown as PrismaService;

    const service = new LcService(prisma);

    await expect(
      service.create(
        {
          lcNumber: 'LC-2026-001',
          companyId: 'comp-1',
          beneficiaryAccountId: 'mfs-1',
          issuingBank: 'HSBC Bangladesh',
          lcValueUsd: 12000,
          piIds: ['pi-1'],
        },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('formats USD amounts into negotiation pack words', () => {
    expect(usdAmountToWords(1250.5)).toBe(
      'US Dollars One Thousand Two Hundred Fifty and Cents Fifty Only',
    );
  });
});
