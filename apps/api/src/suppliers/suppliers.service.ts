import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  PaginatedResult,
  SupplierRecord,
  SupplierStatus,
} from '@expotrims/shared-types';
import type {
  Prisma,
  SupplierStatus as PrismaSupplierStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateSupplierDto, UpdateSupplierDto } from './dto/supplier.dto';

export interface ListSuppliersQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: SupplierStatus;
}

const SUPPLIER_INCLUDE = {
  _count: { select: { purchaseOrders: true } },
} satisfies Prisma.SupplierInclude;

type SupplierWithCount = Prisma.SupplierGetPayload<{
  include: typeof SUPPLIER_INCLUDE;
}>;

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListSuppliersQuery): Promise<PaginatedResult<SupplierRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.SupplierWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaSupplierStatus } : {}),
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
      this.prisma.supplier.count({ where }),
      this.prisma.supplier.findMany({
        where,
        include: SUPPLIER_INCLUDE,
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

  async create(dto: CreateSupplierDto): Promise<SupplierRecord> {
    const created = await this.prisma.supplier.create({
      data: {
        name: dto.name,
        contactPerson: dto.contactPerson ?? null,
        phone: dto.phone ?? null,
        email: dto.email ?? null,
        address: dto.address ?? null,
        leadTimeDays: dto.leadTimeDays ?? null,
        rating: dto.rating ?? null,
      },
      include: SUPPLIER_INCLUDE,
    });
    return this.toRecord(created);
  }

  async update(id: string, dto: UpdateSupplierDto): Promise<SupplierRecord> {
    const existing = await this.prisma.supplier.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Supplier not found.');
    }

    const updated = await this.prisma.supplier.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.contactPerson !== undefined
          ? { contactPerson: dto.contactPerson }
          : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
        ...(dto.address !== undefined ? { address: dto.address } : {}),
        ...(dto.leadTimeDays !== undefined
          ? { leadTimeDays: dto.leadTimeDays }
          : {}),
        ...(dto.rating !== undefined ? { rating: dto.rating } : {}),
        ...(dto.status !== undefined
          ? { status: dto.status as PrismaSupplierStatus }
          : {}),
      },
      include: SUPPLIER_INCLUDE,
    });
    return this.toRecord(updated);
  }

  private toRecord(row: SupplierWithCount): SupplierRecord {
    return {
      id: row.id,
      name: row.name,
      contactPerson: row.contactPerson,
      phone: row.phone,
      email: row.email,
      address: row.address,
      leadTimeDays: row.leadTimeDays,
      rating: row.rating,
      status: row.status as SupplierStatus,
      purchaseOrdersCount: row._count.purchaseOrders,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
