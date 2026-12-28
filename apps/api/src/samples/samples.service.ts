import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  PaginatedResult,
  SampleRequestRecord,
  SampleStatus,
  TrimUom,
} from '@expotrims/shared-types';
import type { Prisma, SampleStatus as PrismaSampleStatus } from '@prisma/client';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateSampleDto, UpdateSampleDto } from './dto/sample.dto';

export interface ListSamplesQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: SampleStatus;
  companyId?: string;
}

const SAMPLE_INCLUDE = {
  company: { select: { id: true, name: true } },
  contact: { select: { id: true, name: true } },
  requestedBy: { select: { id: true, fullName: true } },
} satisfies Prisma.SampleRequestInclude;

type SampleWithRelations = Prisma.SampleRequestGetPayload<{
  include: typeof SAMPLE_INCLUDE;
}>;

export function calculateMarginPercent(
  materialCost: number,
  overheadCost: number,
  quotedRate: number,
): number {
  if (quotedRate <= 0) {
    return 0;
  }
  const totalCost = materialCost + overheadCost;
  const margin = ((quotedRate - totalCost) / quotedRate) * 100;
  return Number(margin.toFixed(2));
}

@Injectable()
export class SamplesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListSamplesQuery,
    actor: AuthenticatedRequestUser,
  ): Promise<PaginatedResult<SampleRequestRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.SampleRequestWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaSampleStatus } : {}),
      ...(query.companyId ? { companyId: query.companyId } : {}),
      ...(actor.rolePreset === 'MARKETING'
        ? {
            OR: [
              { requestedById: actor.userId },
              { company: { marketingOfficerId: actor.userId } },
            ],
          }
        : {}),
      ...(search
        ? {
            AND: [
              {
                OR: [
                  { sampleNumber: { contains: search, mode: 'insensitive' } },
                  { itemName: { contains: search, mode: 'insensitive' } },
                  { styleNumber: { contains: search, mode: 'insensitive' } },
                  { endBuyer: { contains: search, mode: 'insensitive' } },
                  { company: { name: { contains: search, mode: 'insensitive' } } },
                ],
              },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.sampleRequest.count({ where }),
      this.prisma.sampleRequest.findMany({
        where,
        include: SAMPLE_INCLUDE,
        orderBy: { createdAt: 'desc' },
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

  async create(
    dto: CreateSampleDto,
    actor: AuthenticatedRequestUser,
  ): Promise<SampleRequestRecord> {
    const company = await this.prisma.company.findFirst({
      where: { id: dto.companyId, deletedAt: null },
    });
    if (!company) {
      throw new NotFoundException('Buyer company not found.');
    }
    if (company.status === 'BLACKLISTED') {
      throw new BadRequestException(
        'Cannot create a sample request for a blacklisted buyer company.',
      );
    }

    const sampleNumber = await this.generateSampleNumber();

    const created = await this.prisma.sampleRequest.create({
      data: {
        sampleNumber,
        companyId: dto.companyId,
        contactId: dto.contactId ?? null,
        itemCatalogueId: dto.itemCatalogueId ?? null,
        itemName: dto.itemName,
        endBuyer: dto.endBuyer ?? null,
        styleNumber: dto.styleNumber ?? null,
        color: dto.color ?? null,
        measurement: dto.measurement ?? null,
        uom: dto.uom,
        quantity: dto.quantity,
        materialCostUsd: dto.materialCostUsd ?? 0,
        overheadCostUsd: dto.overheadCostUsd ?? 0,
        quotedRateUsd: dto.quotedRateUsd ?? 0,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : null,
        remarks: dto.remarks ?? null,
        requestedById: actor.userId,
      },
      include: SAMPLE_INCLUDE,
    });

    return this.toRecord(created);
  }

  async update(
    id: string,
    dto: UpdateSampleDto,
    actor: AuthenticatedRequestUser,
  ): Promise<SampleRequestRecord> {
    const existing = await this.prisma.sampleRequest.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(actor.rolePreset === 'MARKETING'
          ? { requestedById: actor.userId }
          : {}),
      },
    });

    if (!existing) {
      throw new NotFoundException('Sample request not found.');
    }

    const updated = await this.prisma.sampleRequest.update({
      where: { id },
      data: {
        ...(dto.contactId !== undefined ? { contactId: dto.contactId } : {}),
        ...(dto.itemCatalogueId !== undefined
          ? { itemCatalogueId: dto.itemCatalogueId }
          : {}),
        ...(dto.itemName !== undefined ? { itemName: dto.itemName } : {}),
        ...(dto.endBuyer !== undefined ? { endBuyer: dto.endBuyer } : {}),
        ...(dto.styleNumber !== undefined ? { styleNumber: dto.styleNumber } : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
        ...(dto.measurement !== undefined ? { measurement: dto.measurement } : {}),
        ...(dto.uom !== undefined ? { uom: dto.uom } : {}),
        ...(dto.quantity !== undefined ? { quantity: dto.quantity } : {}),
        ...(dto.materialCostUsd !== undefined
          ? { materialCostUsd: dto.materialCostUsd }
          : {}),
        ...(dto.overheadCostUsd !== undefined
          ? { overheadCostUsd: dto.overheadCostUsd }
          : {}),
        ...(dto.quotedRateUsd !== undefined
          ? { quotedRateUsd: dto.quotedRateUsd }
          : {}),
        ...(dto.status !== undefined
          ? { status: dto.status as PrismaSampleStatus }
          : {}),
        ...(dto.targetDate !== undefined
          ? { targetDate: dto.targetDate ? new Date(dto.targetDate) : null }
          : {}),
        ...(dto.remarks !== undefined ? { remarks: dto.remarks } : {}),
      },
      include: SAMPLE_INCLUDE,
    });

    return this.toRecord(updated);
  }

  private async generateSampleNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `SMP-${year}-`;
    const count = await this.prisma.sampleRequest.count({
      where: { sampleNumber: { startsWith: prefix } },
    });
    return `${prefix}${String(count + 1).padStart(4, '0')}`;
  }

  private toRecord(row: SampleWithRelations): SampleRequestRecord {
    const materialCostUsd = Number(row.materialCostUsd);
    const overheadCostUsd = Number(row.overheadCostUsd);
    const quotedRateUsd = Number(row.quotedRateUsd);

    return {
      id: row.id,
      sampleNumber: row.sampleNumber,
      companyId: row.companyId,
      companyName: row.company.name,
      contactId: row.contactId,
      contactName: row.contact?.name ?? null,
      itemCatalogueId: row.itemCatalogueId,
      itemName: row.itemName,
      endBuyer: row.endBuyer,
      styleNumber: row.styleNumber,
      color: row.color,
      measurement: row.measurement,
      uom: row.uom as TrimUom,
      quantity: Number(row.quantity),
      materialCostUsd,
      overheadCostUsd,
      quotedRateUsd,
      marginPercent: calculateMarginPercent(
        materialCostUsd,
        overheadCostUsd,
        quotedRateUsd,
      ),
      status: row.status as SampleStatus,
      targetDate: row.targetDate ? row.targetDate.toISOString() : null,
      remarks: row.remarks,
      requestedById: row.requestedById,
      requestedByName: row.requestedBy.fullName,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
