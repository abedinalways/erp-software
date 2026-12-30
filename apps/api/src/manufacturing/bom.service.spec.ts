import type { PrismaService } from '../prisma/prisma.service';
import { BomService } from './bom.service';

describe('BomService', () => {
  it('computes net, gross (with wastage), and stock shortage per 1,000 units', async () => {
    const prisma = {
      itemCatalogue: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'item-1',
          name: 'Drawstring & Drawcord',
          defaultUom: 'yard',
          bomRecipes: [
            {
              rmCatalogueId: 'rm-1',
              qtyPer1000Units: 10,
              wastagePercent: 5,
              rmCatalogue: {
                name: '100% Cotton Yarn 20/2',
                defaultUom: 'kg',
                stockLots: [{ quantityOnHand: 40 }],
              },
            },
          ],
        }),
      },
    } as unknown as PrismaService;

    const service = new BomService(prisma);
    const result = await service.calculateRequirement('item-1', 5000);

    expect(result.requirements[0]?.netRequiredQty).toBe(50);
    expect(result.requirements[0]?.grossRequiredQty).toBe(52.5);
    expect(result.requirements[0]?.shortageQty).toBe(12.5);
  });
});
