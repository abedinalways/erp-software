import { NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { PurchasesService } from './purchases.service';

describe('PurchasesService', () => {
  const prismaMock = {
    supplier: { findFirst: jest.fn() },
  } as unknown as PrismaService;

  const service = new PurchasesService(prismaMock);

  it('throws NotFoundException when creating a PO for an unknown supplier', async () => {
    (prismaMock.supplier.findFirst as jest.Mock).mockResolvedValueOnce(null);

    await expect(
      service.create(
        {
          kind: 'RAW_MATERIAL',
          supplierId: 'missing',
          currency: 'BDT',
          items: [
            {
              itemName: 'Polyester Yarn',
              uom: 'kg',
              quantityOrdered: 100,
              unitPrice: 210,
            },
          ],
        },
        'u1',
      ),
    ).rejects.toThrow(NotFoundException);
  });
});
