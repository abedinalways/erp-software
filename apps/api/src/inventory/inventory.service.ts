import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  FinishedStockRecord,
  PaginatedResult,
  RmStockLotRecord,
  TrimUom,
  WastageRecord,
} from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateWastageDto,
  FinishedStockAdjustDto,
  RmStockAdjustDto,
  SellWastageDto,
} from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async listRmLots(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResult<RmStockLotRecord>> {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const search = params.search?.trim();

    const where: Prisma.RawMaterialLotWhereInput = search
      ? {
          OR: [
            { color: { contains: search, mode: 'insensitive' } },
            { dyeLot: { contains: search, mode: 'insensitive' } },
            { rmCatalogue: { name: { contains: search, mode: 'insensitive' } } },
            { rmCatalogue: { code: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const [total, rows] = await Promise.all([
      this.prisma.rawMaterialLot.count({ where }),
      this.prisma.rawMaterialLot.findMany({
        where,
        include: { rmCatalogue: true },
        orderBy: [{ rmCatalogue: { name: 'asc' } }, { color: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: rows.map((row) => {
        const qty = Number(row.quantityOnHand);
        const reorder = Number(row.rmCatalogue.reorderLevel);
        return {
          id: row.id,
          rmCatalogueId: row.rmCatalogueId,
          rmCode: row.rmCatalogue.code,
          rmName: row.rmCatalogue.name,
          countSpec: row.rmCatalogue.countSpec,
          color: row.color,
          dyeLot: row.dyeLot,
          uom: row.uom as TrimUom,
          quantityOnHand: qty,
          reorderLevel: reorder,
          isLowStock: reorder > 0 && qty <= reorder,
          updatedAt: row.updatedAt.toISOString(),
        };
      }),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async adjustRmStock(
    dto: RmStockAdjustDto,
    actorId: string,
  ): Promise<RmStockLotRecord> {
    const rm = await this.prisma.rawMaterialCatalogue.findFirst({
      where: { id: dto.rmCatalogueId, deletedAt: null },
    });
    if (!rm) {
      throw new NotFoundException('Raw material catalogue record not found.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.rawMaterialLot.findUnique({
        where: {
          rmCatalogueId_color_dyeLot: {
            rmCatalogueId: dto.rmCatalogueId,
            color: dto.color,
            dyeLot: dto.dyeLot,
          },
        },
      });

      const currentQty = existing ? Number(existing.quantityOnHand) : 0;
      const nextQty =
        dto.direction === 'IN'
          ? currentQty + dto.quantity
          : currentQty - dto.quantity;

      if (nextQty < 0) {
        throw new BadRequestException(
          `Insufficient stock for ${rm.name} (${dto.color} / ${dto.dyeLot}). Available: ${currentQty}.`,
        );
      }

      const lot = existing
        ? await tx.rawMaterialLot.update({
            where: { id: existing.id },
            data: { quantityOnHand: nextQty },
            include: { rmCatalogue: true },
          })
        : await tx.rawMaterialLot.create({
            data: {
              rmCatalogueId: dto.rmCatalogueId,
              color: dto.color,
              dyeLot: dto.dyeLot,
              uom: rm.defaultUom,
              quantityOnHand: nextQty,
            },
            include: { rmCatalogue: true },
          });

      await tx.stockMovement.create({
        data: {
          rmLotId: lot.id,
          direction: dto.direction,
          quantity: dto.quantity,
          reason: dto.reason ?? null,
          referenceCode: dto.referenceCode ?? null,
          actorId,
        },
      });

      return lot;
    });

    const qty = Number(updated.quantityOnHand);
    const reorder = Number(updated.rmCatalogue.reorderLevel);
    return {
      id: updated.id,
      rmCatalogueId: updated.rmCatalogueId,
      rmCode: updated.rmCatalogue.code,
      rmName: updated.rmCatalogue.name,
      countSpec: updated.rmCatalogue.countSpec,
      color: updated.color,
      dyeLot: updated.dyeLot,
      uom: updated.uom as TrimUom,
      quantityOnHand: qty,
      reorderLevel: reorder,
      isLowStock: reorder > 0 && qty <= reorder,
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async listFinishedStock(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResult<FinishedStockRecord>> {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const search = params.search?.trim();

    const where: Prisma.FinishedGoodsStockWhereInput = search
      ? {
          OR: [
            { itemName: { contains: search, mode: 'insensitive' } },
            { color: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [total, rows] = await Promise.all([
      this.prisma.finishedGoodsStock.count({ where }),
      this.prisma.finishedGoodsStock.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map((row) => ({
        id: row.id,
        itemName: row.itemName,
        color: row.color,
        measurement: row.measurement,
        uom: row.uom as TrimUom,
        quantityOnHand: Number(row.quantityOnHand),
        updatedAt: row.updatedAt.toISOString(),
      })),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async adjustFinishedStock(
    dto: FinishedStockAdjustDto,
  ): Promise<FinishedStockRecord> {
    const existing = await this.prisma.finishedGoodsStock.findFirst({
      where: {
        itemName: dto.itemName,
        color: dto.color ?? null,
        measurement: dto.measurement ?? null,
        uom: dto.uom,
      },
    });

    const currentQty = existing ? Number(existing.quantityOnHand) : 0;
    const nextQty =
      dto.direction === 'IN'
        ? currentQty + dto.quantity
        : currentQty - dto.quantity;

    if (nextQty < 0) {
      throw new BadRequestException(
        `Insufficient finished stock for ${dto.itemName}. Available: ${currentQty}.`,
      );
    }

    const row = existing
      ? await this.prisma.finishedGoodsStock.update({
          where: { id: existing.id },
          data: { quantityOnHand: nextQty },
        })
      : await this.prisma.finishedGoodsStock.create({
          data: {
            itemCatalogueId: dto.itemCatalogueId ?? null,
            itemName: dto.itemName,
            color: dto.color ?? null,
            measurement: dto.measurement ?? null,
            uom: dto.uom,
            quantityOnHand: nextQty,
          },
        });

    return {
      id: row.id,
      itemName: row.itemName,
      color: row.color,
      measurement: row.measurement,
      uom: row.uom as TrimUom,
      quantityOnHand: Number(row.quantityOnHand),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async listWastage(): Promise<WastageRecord[]> {
    const rows = await this.prisma.wastageEntry.findMany({
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((row) => ({
      id: row.id,
      itemName: row.itemName,
      color: row.color,
      uom: row.uom as TrimUom,
      quantityAvailable: Number(row.quantityAvailable),
      note: row.note,
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  async addWastage(dto: CreateWastageDto): Promise<WastageRecord> {
    const row = await this.prisma.wastageEntry.create({
      data: {
        itemName: dto.itemName,
        color: dto.color ?? null,
        uom: dto.uom,
        quantityAvailable: dto.quantity,
        note: dto.note ?? null,
      },
    });

    return {
      id: row.id,
      itemName: row.itemName,
      color: row.color,
      uom: row.uom as TrimUom,
      quantityAvailable: Number(row.quantityAvailable),
      note: row.note,
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async sellWastage(id: string, dto: SellWastageDto): Promise<WastageRecord> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const entry = await tx.wastageEntry.findUnique({ where: { id } });
      if (!entry) {
        throw new NotFoundException('Wastage record not found.');
      }

      const available = Number(entry.quantityAvailable);
      if (dto.quantitySold > available) {
        throw new BadRequestException(
          `Cannot sell ${dto.quantitySold}; only ${available} available.`,
        );
      }

      await tx.wastageSale.create({
        data: {
          wastageId: id,
          buyerName: dto.buyerName,
          quantitySold: dto.quantitySold,
          saleAmountBdt: dto.saleAmountBdt,
          note: dto.note ?? null,
        },
      });

      return tx.wastageEntry.update({
        where: { id },
        data: { quantityAvailable: available - dto.quantitySold },
      });
    });

    return {
      id: updated.id,
      itemName: updated.itemName,
      color: updated.color,
      uom: updated.uom as TrimUom,
      quantityAvailable: Number(updated.quantityAvailable),
      note: updated.note,
      updatedAt: updated.updatedAt.toISOString(),
    };
  }
}
