import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  BomCalculationResult,
  BomRecipeRecord,
} from '@expotrims/shared-types';
import { PrismaService } from '../prisma/prisma.service';
import type { UpsertBomRecipeDto } from './dto/manufacturing.dto';

@Injectable()
export class BomService {
  constructor(private readonly prisma: PrismaService) {}

  async listRecipes(itemCatalogueId?: string): Promise<BomRecipeRecord[]> {
    const rows = await this.prisma.itemBomRecipe.findMany({
      where: itemCatalogueId ? { itemCatalogueId } : undefined,
      include: {
        itemCatalogue: { select: { name: true, defaultUom: true } },
        rmCatalogue: { select: { name: true, defaultUom: true } },
      },
      orderBy: [{ itemCatalogue: { name: 'asc' } }, { createdAt: 'asc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      itemCatalogueId: row.itemCatalogueId,
      itemName: row.itemCatalogue.name,
      itemUom: row.itemCatalogue.defaultUom,
      rmCatalogueId: row.rmCatalogueId,
      rmName: row.rmCatalogue.name,
      rmUom: row.rmCatalogue.defaultUom,
      qtyPer1000Units: Number(row.qtyPer1000Units),
      wastagePercent: Number(row.wastagePercent),
      notes: row.notes,
    }));
  }

  async upsertRecipe(dto: UpsertBomRecipeDto): Promise<BomRecipeRecord> {
    const saved = await this.prisma.itemBomRecipe.upsert({
      where: {
        itemCatalogueId_rmCatalogueId: {
          itemCatalogueId: dto.itemCatalogueId,
          rmCatalogueId: dto.rmCatalogueId,
        },
      },
      update: {
        qtyPer1000Units: dto.qtyPer1000Units,
        wastagePercent: dto.wastagePercent ?? 3,
        notes: dto.notes?.trim() || null,
      },
      create: {
        itemCatalogueId: dto.itemCatalogueId,
        rmCatalogueId: dto.rmCatalogueId,
        qtyPer1000Units: dto.qtyPer1000Units,
        wastagePercent: dto.wastagePercent ?? 3,
        notes: dto.notes?.trim() || null,
      },
      include: {
        itemCatalogue: { select: { name: true, defaultUom: true } },
        rmCatalogue: { select: { name: true, defaultUom: true } },
      },
    });

    return {
      id: saved.id,
      itemCatalogueId: saved.itemCatalogueId,
      itemName: saved.itemCatalogue.name,
      itemUom: saved.itemCatalogue.defaultUom,
      rmCatalogueId: saved.rmCatalogueId,
      rmName: saved.rmCatalogue.name,
      rmUom: saved.rmCatalogue.defaultUom,
      qtyPer1000Units: Number(saved.qtyPer1000Units),
      wastagePercent: Number(saved.wastagePercent),
      notes: saved.notes,
    };
  }

  async deleteRecipe(id: string): Promise<{ deleted: true }> {
    await this.prisma.itemBomRecipe.delete({ where: { id } });
    return { deleted: true };
  }

  async calculateRequirement(
    itemCatalogueId: string,
    orderQty: number,
  ): Promise<BomCalculationResult> {
    if (!Number.isFinite(orderQty) || orderQty <= 0) {
      throw new BadRequestException('Order quantity must be greater than zero.');
    }

    const item = await this.prisma.itemCatalogue.findUnique({
      where: { id: itemCatalogueId },
      include: {
        bomRecipes: {
          include: {
            rmCatalogue: {
              include: {
                stockLots: { select: { quantityOnHand: true } },
              },
            },
          },
        },
      },
    });
    if (!item) {
      throw new NotFoundException('Catalogue item not found.');
    }

    const requirements = item.bomRecipes.map((recipe) => {
      const perThousand = Number(recipe.qtyPer1000Units);
      const wastagePercent = Number(recipe.wastagePercent);
      const netRequiredQty = Number(((orderQty / 1000) * perThousand).toFixed(4));
      const grossRequiredQty = Number(
        (netRequiredQty * (1 + wastagePercent / 100)).toFixed(4),
      );
      const stockOnHand = Number(
        recipe.rmCatalogue.stockLots
          .reduce((sum, lot) => sum + Number(lot.quantityOnHand), 0)
          .toFixed(4),
      );
      const shortageQty = Number(
        Math.max(0, grossRequiredQty - stockOnHand).toFixed(4),
      );

      return {
        rmCatalogueId: recipe.rmCatalogueId,
        rmName: recipe.rmCatalogue.name,
        rmUom: recipe.rmCatalogue.defaultUom,
        netRequiredQty,
        wastagePercent,
        grossRequiredQty,
        stockOnHand,
        shortageQty,
      };
    });

    return {
      itemCatalogueId: item.id,
      itemName: item.name,
      itemUom: item.defaultUom,
      orderQty,
      requirements,
    };
  }
}
