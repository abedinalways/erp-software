import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import type { PrismaService } from '../prisma/prisma.service';
import { groupOrderUoms } from './orders.mapper';
import { computeLineTotalUsd, OrdersService } from './orders.service';

describe('OrdersService', () => {
  const prismaMock = {
    company: { findFirst: jest.fn() },
    salesOrder: { findFirst: jest.fn() },
  } as unknown as PrismaService;

  const service = new OrdersService(prismaMock);
  const marketingUser: AuthenticatedRequestUser = {
    userId: 'u2',
    email: 'marketing@expobd.net',
    rolePreset: 'MARKETING',
    permissions: [],
    sessionId: 's2',
    tokenVersion: 0,
  };

  it('preserves 4-decimal unit pricing and groups mixed UOMs accurately', () => {
    expect(computeLineTotalUsd(9549, 0.08)).toBe(763.92);
    expect(computeLineTotalUsd(1000, 0.0125)).toBe(12.5);

    const grouped = groupOrderUoms([
      { uom: 'yard', quantity: 4971 },
      { uom: 'yard', quantity: 4578 },
      { uom: 'gross', quantity: 50 },
    ]);

    expect(grouped).toEqual([
      { uom: 'yard', quantity: 9549 },
      { uom: 'gross', quantity: 50 },
    ]);
  });

  it('blocks creating orders for blacklisted buyers', async () => {
    (prismaMock.company.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'c1',
      status: 'BLACKLISTED',
      deletedAt: null,
    });

    await expect(
      service.create(
        {
          companyId: 'c1',
          items: [{ itemName: 'Drawstring', uom: 'yard', quantity: 100, rateUsd: 0.08 }],
        },
        marketingUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents users without ORDERS_APPROVE permission from approving orders', async () => {
    const now = new Date();
    (prismaMock.salesOrder.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'ord-1',
      orderNumber: 'ORD-2026-0001',
      companyId: 'c1',
      company: { id: 'c1', name: 'Sparkle Knit' },
      contactId: null,
      contact: null,
      poNumber: null,
      endBuyer: null,
      styleNumber: null,
      season: null,
      jobNumber: null,
      orderDate: now,
      deliveryDate: null,
      priority: 'MEDIUM',
      status: 'PENDING_APPROVAL',
      totalAmountUsd: 100,
      remarks: null,
      createdById: 'u2',
      createdBy: { id: 'u2', fullName: 'Marketing' },
      items: [],
      piLinks: [],
      history: [],
      createdAt: now,
      updatedAt: now,
    });

    await expect(
      service.transitionStatus('ord-1', { status: 'APPROVED' }, marketingUser),
    ).rejects.toThrow(ForbiddenException);
  });
});
