import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  PaginatedResult,
  RmCatalogueRecord,
  TrimUom,
} from '@expotrims/shared-types';
import type { Prisma, RawMaterialCatalogue } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateRmCatalogueDto,
  UpdateRmCatalogueDto,
} from './dto/rm-catalogue.dto';
import type { ListCatalogueQuery } from './item-catalogue.service';

@Injectable()
export class RmCatalogueService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListCatalogueQuery,
  ): Promise<PaginatedResult<RmCatalogueRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.RawMaterialCatalogueWhereInput = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { code: { contains: search, mode: 'insensitive' } },
              { name: { contains: search, mode: 'insensitive' } },
              { countSpec: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.rawMaterialCatalogue.count({ where }),
      this.prisma.rawMaterialCatalogue.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: rows.map((row) => this.toRecord(row)),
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

  async create(dto: CreateRmCatalogueDto): Promise<RmCatalogueRecord> {
    const existing = await this.prisma.rawMaterialCatalogue.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException(`Raw material code "${dto.code}" already exists.`);
    }

    const created = await this.prisma.rawMaterialCatalogue.create({
      data: {
        code: dto.code,
        name: dto.name,
        countSpec: dto.countSpec ?? null,
        defaultUom: dto.defaultUom,
        reorderLevel: dto.reorderLevel ?? 0,
        trackColorAndLot: dto.trackColorAndLot ?? true,
        description: dto.description ?? null,
      },
    });

    return this.toRecord(created);
  }

  async update(
    id: string,
    dto: UpdateRmCatalogueDto,
  ): Promise<RmCatalogueRecord> {
    const existing = await this.prisma.rawMaterialCatalogue.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Raw material record not found.');
    }

    const updated = await this.prisma.rawMaterialCatalogue.update({
      where: { id },
      data: {
        ...(dto.code !== undefined ? { code: dto.code } : {}),
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.countSpec !== undefined ? { countSpec: dto.countSpec } : {}),
        ...(dto.defaultUom !== undefined ? { defaultUom: dto.defaultUom } : {}),
        ...(dto.reorderLevel !== undefined ? { reorderLevel: dto.reorderLevel } : {}),
        ...(dto.trackColorAndLot !== undefined
          ? { trackColorAndLot: dto.trackColorAndLot }
          : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });

    return this.toRecord(updated);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.rawMaterialCatalogue.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Raw material record not found.');
    }

    await this.prisma.rawMaterialCatalogue.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { deleted: true };
  }

  private toRecord(row: RawMaterialCatalogue): RmCatalogueRecord {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      countSpec: row.countSpec,
      defaultUom: row.defaultUom as TrimUom,
      reorderLevel: Number(row.reorderLevel),
      trackColorAndLot: row.trackColorAndLot,
      description: row.description,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
