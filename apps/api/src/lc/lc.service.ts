import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  LcNegotiationPack,
  LcStatus,
  LetterOfCreditRecord,
  PaginatedResult,
} from '@expotrims/shared-types';
import type { LcStatus as PrismaLcStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  AddLcAmendmentDto,
  CreateLcDto,
  UpdateLcStageDto,
} from './dto/lc.dto';
import { LC_INCLUDE, mapLcRecord } from './lc.mapper';
import { usdAmountToWords } from './usd-words';

export interface ListLcQuery {
  page?: number;
  limit?: number;
  status?: LcStatus;
  companyId?: string;
  search?: string;
}

@Injectable()
export class LcService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListLcQuery): Promise<PaginatedResult<LetterOfCreditRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.LetterOfCreditWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaLcStatus } : {}),
      ...(query.companyId ? { companyId: query.companyId } : {}),
      ...(search
        ? {
            OR: [
              { lcNumber: { contains: search, mode: 'insensitive' } },
              { issuingBank: { contains: search, mode: 'insensitive' } },
              { company: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.letterOfCredit.count({ where }),
      this.prisma.letterOfCredit.findMany({
        where,
        include: LC_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: rows.map(mapLcRecord),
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

  async findById(id: string): Promise<LetterOfCreditRecord> {
    const lc = await this.prisma.letterOfCredit.findFirst({
      where: { id, deletedAt: null },
      include: LC_INCLUDE,
    });
    if (!lc) {
      throw new NotFoundException('Letter of Credit not found.');
    }
    return mapLcRecord(lc);
  }

  async create(
    dto: CreateLcDto,
    actorId: string,
  ): Promise<LetterOfCreditRecord> {
    const lcNumber = dto.lcNumber.trim().toUpperCase();
    const duplicate = await this.prisma.letterOfCredit.findUnique({
      where: { lcNumber },
    });
    if (duplicate) {
      throw new ConflictException(`L/C number "${lcNumber}" already exists.`);
    }

    if (dto.beneficiaryAccountId) {
      const account = await this.prisma.bankAccount.findFirst({
        where: { id: dto.beneficiaryAccountId, deletedAt: null, isActive: true },
      });
      if (!account || !account.isLcEligible) {
        throw new BadRequestException(
          'Selected beneficiary account must be an active Bank or Overdraft account eligible for L/C.',
        );
      }
    }

    const uniquePiIds = Array.from(new Set(dto.piIds));
    const pis = await this.prisma.proformaInvoice.findMany({
      where: {
        id: { in: uniquePiIds },
        companyId: dto.companyId,
        deletedAt: null,
      },
    });
    if (pis.length !== uniquePiIds.length) {
      throw new BadRequestException(
        'All linked Proforma Invoices must exist and belong to the selected buyer company.',
      );
    }

    const created = await this.prisma.letterOfCredit.create({
      data: {
        lcNumber,
        companyId: dto.companyId,
        beneficiaryAccountId: dto.beneficiaryAccountId ?? null,
        issuingBank: dto.issuingBank.trim(),
        advisingBank: dto.advisingBank?.trim() || null,
        lcDate: dto.lcDate ? new Date(dto.lcDate) : new Date(),
        shipmentDate: dto.shipmentDate ? new Date(dto.shipmentDate) : null,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        tenorDays: dto.tenorDays ?? 90,
        lcValueUsd: dto.lcValueUsd,
        status: (dto.status ?? 'OPENED') as PrismaLcStatus,
        remarks: dto.remarks?.trim() || null,
        createdById: actorId,
        piLinks: {
          create: uniquePiIds.map((piId) => ({ piId })),
        },
      },
      include: LC_INCLUDE,
    });

    return mapLcRecord(created);
  }

  async updateStage(
    id: string,
    dto: UpdateLcStageDto,
  ): Promise<LetterOfCreditRecord> {
    const existing = await this.prisma.letterOfCredit.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Letter of Credit not found.');
    }

    const now = new Date();
    let maturityDate = dto.maturityDate
      ? new Date(dto.maturityDate)
      : existing.maturityDate;

    if (dto.status === 'ACCEPTED' && !maturityDate) {
      maturityDate = new Date(
        now.getTime() + existing.tenorDays * 24 * 60 * 60 * 1000,
      );
    }

    const updated = await this.prisma.letterOfCredit.update({
      where: { id },
      data: {
        status: dto.status as PrismaLcStatus,
        ...(dto.status === 'DOCS_SUBMITTED' && !existing.docsSubmittedAt
          ? { docsSubmittedAt: now }
          : {}),
        ...(dto.status === 'ACCEPTED' && !existing.acceptedAt
          ? { acceptedAt: now }
          : {}),
        ...(maturityDate ? { maturityDate } : {}),
        ...(dto.status === 'REALIZED'
          ? {
              realizedAt: existing.realizedAt ?? now,
              realizedAmountUsd:
                dto.realizedAmountUsd ?? Number(existing.lcValueUsd),
            }
          : {}),
        ...(dto.remarks !== undefined ? { remarks: dto.remarks.trim() || null } : {}),
      },
      include: LC_INCLUDE,
    });

    return mapLcRecord(updated);
  }

  async addAmendment(
    id: string,
    dto: AddLcAmendmentDto,
    actorId: string,
  ): Promise<LetterOfCreditRecord> {
    const existing = await this.prisma.letterOfCredit.findFirst({
      where: { id, deletedAt: null },
      include: { amendments: true },
    });
    if (!existing) {
      throw new NotFoundException('Letter of Credit not found.');
    }

    const nextNo = existing.amendments.length + 1;
    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.lcAmendment.create({
        data: {
          lcId: id,
          amendmentNo: nextNo,
          amendmentDate: dto.amendmentDate
            ? new Date(dto.amendmentDate)
            : new Date(),
          newLcValueUsd: dto.newLcValueUsd ?? null,
          newShipmentDate: dto.newShipmentDate
            ? new Date(dto.newShipmentDate)
            : null,
          newExpiryDate: dto.newExpiryDate ? new Date(dto.newExpiryDate) : null,
          summary: dto.summary.trim(),
          actorId,
        },
      });

      return tx.letterOfCredit.update({
        where: { id },
        data: {
          ...(dto.newLcValueUsd !== undefined
            ? { lcValueUsd: dto.newLcValueUsd }
            : {}),
          ...(dto.newShipmentDate !== undefined
            ? { shipmentDate: new Date(dto.newShipmentDate) }
            : {}),
          ...(dto.newExpiryDate !== undefined
            ? { expiryDate: new Date(dto.newExpiryDate) }
            : {}),
          ...(existing.status === 'OPENED' || existing.status === 'DRAFT'
            ? { status: 'AMENDED' }
            : {}),
        },
        include: LC_INCLUDE,
      });
    });

    return mapLcRecord(updated);
  }

  async getNegotiationPack(id: string): Promise<LcNegotiationPack> {
    const lc = await this.prisma.letterOfCredit.findFirst({
      where: { id, deletedAt: null },
      include: LC_INCLUDE,
    });
    if (!lc) {
      throw new NotFoundException('Letter of Credit not found.');
    }

    const mapped = mapLcRecord(lc);
    const totalNegotiationUsd =
      mapped.billedAmountUsd > 0 ? mapped.billedAmountUsd : mapped.lcValueUsd;

    return {
      lc: mapped,
      buyerAddress: lc.company.address,
      beneficiaryBank: lc.beneficiaryAccount
        ? {
            name: lc.beneficiaryAccount.name,
            bankName: lc.beneficiaryAccount.bankName,
            branchName: lc.beneficiaryAccount.branchName,
            accountNumber: lc.beneficiaryAccount.accountNumber,
            swiftCode: lc.beneficiaryAccount.swiftCode,
            routingNumber: lc.beneficiaryAccount.routingNumber,
          }
        : null,
      bills: lc.bills.map((bill) => ({
        id: bill.id,
        billNumber: bill.billNumber,
        billDate: bill.billDate.toISOString(),
        totalAmount: Number(bill.totalAmount),
        challans: bill.challanLinks.map((link) => ({
          challanNumber: link.challan.challanNumber,
          gatePassNumber: link.challan.gatePassNumber,
          dispatchedAt: link.challan.dispatchedAt.toISOString(),
          amount: Number(link.amount),
        })),
      })),
      totalNegotiationUsd,
      amountInWords: usdAmountToWords(totalNegotiationUsd),
    };
  }

  async delete(id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.letterOfCredit.findFirst({
      where: { id, deletedAt: null },
      include: { bills: { where: { deletedAt: null } } },
    });
    if (!existing) {
      throw new NotFoundException('Letter of Credit not found.');
    }
    if (existing.bills.length > 0) {
      throw new BadRequestException(
        'Cannot delete an L/C that already has Buyer Bills linked.',
      );
    }

    await this.prisma.letterOfCredit.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { deleted: true };
  }
}
