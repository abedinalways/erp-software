import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  BuyingHouseRecord,
  CompanyStatus,
  PaginatedResult,
} from '@expotrims/shared-types';
import type {
  CompanyStatus as PrismaCompanyStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateBuyingHouseDto,
  UpdateBuyingHouseDto,
} from './dto/buying-houses.dto';

export interface ListBuyingHousesQuery {
  page?: number;
  limit?: number;
  status?: CompanyStatus;
  search?: string;
}

@Injectable()
export class BuyingHousesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListBuyingHousesQuery,
  ): Promise<PaginatedResult<BuyingHouseRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.BuyingHouseWhereInput = {
      deletedAt: null,
      ...(query.status
        ? { status: query.status as PrismaCompanyStatus }
        : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { contactPerson: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.buyingHouse.count({ where }),
      this.prisma.buyingHouse.findMany({
        where,
        include: { _count: { select: { salesOrders: true } } },
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        country: row.country,
        contactPerson: row.contactPerson,
        phone: row.phone,
        email: row.email,
        address: row.address,
        status: row.status as CompanyStatus,
        orderCount: row._count.salesOrders,
        createdAt: row.createdAt.toISOString(),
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

  async create(dto: CreateBuyingHouseDto): Promise<BuyingHouseRecord> {
    const created = await this.prisma.buyingHouse.create({
      data: {
        name: dto.name.trim(),
        country: dto.country?.trim() || 'Bangladesh',
        contactPerson: dto.contactPerson?.trim() || null,
        phone: dto.phone?.trim() || null,
        email: dto.email?.trim() || null,
        address: dto.address?.trim() || null,
      },
      include: { _count: { select: { salesOrders: true } } },
    });

    return {
      id: created.id,
      name: created.name,
      country: created.country,
      contactPerson: created.contactPerson,
      phone: created.phone,
      email: created.email,
      address: created.address,
      status: created.status as CompanyStatus,
      orderCount: created._count.salesOrders,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async update(
    id: string,
    dto: UpdateBuyingHouseDto,
  ): Promise<BuyingHouseRecord> {
    const existing = await this.prisma.buyingHouse.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Buying house not found.');
    }

    const updated = await this.prisma.buyingHouse.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.country !== undefined ? { country: dto.country.trim() } : {}),
        ...(dto.contactPerson !== undefined
          ? { contactPerson: dto.contactPerson.trim() || null }
          : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone.trim() || null } : {}),
        ...(dto.email !== undefined ? { email: dto.email.trim() || null } : {}),
        ...(dto.address !== undefined
          ? { address: dto.address.trim() || null }
          : {}),
        ...(dto.status !== undefined
          ? { status: dto.status as PrismaCompanyStatus }
          : {}),
      },
      include: { _count: { select: { salesOrders: true } } },
    });

    return {
      id: updated.id,
      name: updated.name,
      country: updated.country,
      contactPerson: updated.contactPerson,
      phone: updated.phone,
      email: updated.email,
      address: updated.address,
      status: updated.status as CompanyStatus,
      orderCount: updated._count.salesOrders,
      createdAt: updated.createdAt.toISOString(),
    };
  }
}
