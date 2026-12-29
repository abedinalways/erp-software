import { BadRequestException } from '@nestjs/common';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import type { PrismaService } from '../prisma/prisma.service';
import { ProformaInvoicesService } from './pi.service';

describe('ProformaInvoicesService', () => {
  const prismaMock = {
    salesOrder: { findMany: jest.fn() },
  } as unknown as PrismaService;

  const service = new ProformaInvoicesService(prismaMock);
  const actor: AuthenticatedRequestUser = {
    userId: 'u1',
    email: 'admin@expobd.net',
    rolePreset: 'SUPER_ADMIN',
    permissions: [],
    sessionId: 's1',
    tokenVersion: 0,
  };

  it('rejects creating a consolidated PI when an order is still a DRAFT', async () => {
    (prismaMock.salesOrder.findMany as jest.Mock).mockResolvedValueOnce([
      { id: 'o1', orderNumber: 'ORD-2026-0001', status: 'DRAFT', totalAmountUsd: 500 },
    ]);

    await expect(
      service.create(
        {
          companyId: 'c1',
          orderIds: ['o1'],
          ourBankName: 'Islami Bank Bangladesh PLC',
          advisingBank: 'Dutch-Bangla Bank PLC',
          offerValidity: '15 Days',
          paymentTerms: '90 Days Deferred L/C',
        },
        actor,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
