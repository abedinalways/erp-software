import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CatalogueFieldDefinition,
  ItemCatalogueRecord,
  PaginatedResult,
  TrimUom,
} from '@expotrims/shared-types';
import type { ItemCatalogue, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateItemCatalogueDto,
  UpdateItemCatalogueDto,
} from './dto/item-catalogue.dto';
import { STANDARD_GARMENT_TRIMS } from './standard-trims.data';

export interface ListCatalogueQuery {
  page?: number;
  limit?: number;
  search?: string;
}

@Injectable()
export class ItemCatalogueService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListCatalogueQuery,
  ): Promise<PaginatedResult<ItemCatalogueRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.ItemCatalogueWhereInput = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { code: { contains: search, mode: 'insensitive' } },
              { name: { contains: search, mode: 'insensitive' } },
              { category: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.itemCatalogue.count({ where }),
      this.prisma.itemCatalogue.findMany({
        where,
        orderBy: [{ category: 'asc' }, { name: 'asc' }],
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

  async create(dto: CreateItemCatalogueDto): Promise<ItemCatalogueRecord> {
    const existing = await this.prisma.itemCatalogue.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException(`Item code "${dto.code}" already exists.`);
    }

    const created = await this.prisma.itemCatalogue.create({
      data: {
        code: dto.code,
        name: dto.name,
        category: dto.category,
        defaultUom: dto.defaultUom,
        description: dto.description ?? null,
        specFields: (dto.specFields ?? []) as unknown as Prisma.InputJsonValue,
      },
    });

    return this.toRecord(created);
  }

  async update(
    id: string,
    dto: UpdateItemCatalogueDto,
  ): Promise<ItemCatalogueRecord> {
    const existing = await this.prisma.itemCatalogue.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Item catalogue record not found.');
    }

    const updated = await this.prisma.itemCatalogue.update({
      where: { id },
      data: {
        ...(dto.code !== undefined ? { code: dto.code } : {}),
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.defaultUom !== undefined ? { defaultUom: dto.defaultUom } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.specFields !== undefined
          ? { specFields: dto.specFields as unknown as Prisma.InputJsonValue }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });

    return this.toRecord(updated);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.itemCatalogue.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Item catalogue record not found.');
    }

    await this.prisma.itemCatalogue.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { deleted: true };
  }

  async loadStandardTrims(): Promise<{ createdCount: number }> {
    let createdCount = 0;

    for (const item of STANDARD_GARMENT_TRIMS) {
      const existing = await this.prisma.itemCatalogue.findUnique({
        where: { code: item.code },
      });
      if (!existing) {
        await this.prisma.itemCatalogue.create({
          data: {
            code: item.code,
            name: item.name,
            category: item.category,
            defaultUom: item.defaultUom,
            description: item.description ?? null,
            specFields: (item.specFields ?? []) as unknown as Prisma.InputJsonValue,
          },
        });
        createdCount += 1;
      }
    }

    return { createdCount };
  }

  private toRecord(row: ItemCatalogue): ItemCatalogueRecord {
    const specFields = Array.isArray(row.specFields)
      ? (row.specFields as unknown as CatalogueFieldDefinition[])
      : [];

    return {
      id: row.id,
      code: row.code,
      name: row.name,
      category: row.category,
      defaultUom: row.defaultUom as TrimUom,
      description: row.description,
      specFields,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
