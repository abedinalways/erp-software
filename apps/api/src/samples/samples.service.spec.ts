import { BadRequestException } from '@nestjs/common';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import type { PrismaService } from '../prisma/prisma.service';
import { calculateMarginPercent, SamplesService } from './samples.service';

describe('SamplesService', () => {
  const prismaMock = {
    company: { findFirst: jest.fn() },
    sampleRequest: { count: jest.fn(), create: jest.fn() },
  } as unknown as PrismaService;

  const service = new SamplesService(prismaMock);
  const actor: AuthenticatedRequestUser = {
    userId: 'u1',
    email: 'marketing@expobd.net',
    rolePreset: 'MARKETING',
    permissions: [],
    sessionId: 's1',
    tokenVersion: 0,
  };

  it('calculates margin percentage accurately for 4-decimal trims pricing', () => {
    expect(calculateMarginPercent(0.04, 0.015, 0.08)).toBe(31.25);
    expect(calculateMarginPercent(0.05, 0.01, 0)).toBe(0);
  });

  it('rejects sample requests for blacklisted buyer companies', async () => {
    (prismaMock.company.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'c1',
      status: 'BLACKLISTED',
      deletedAt: null,
    });

    await expect(
      service.create(
        {
          companyId: 'c1',
          itemName: 'Drawstring',
          uom: 'yard',
          quantity: 50,
        },
        actor,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
