import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CompanyContactRecord,
  CompanyDetailRecord,
  CompanyRecord,
  CompanyStatus,
  PaginatedResult,
} from '@expotrims/shared-types';
import type {
  CompanyContact,
  CompanyStatus as PrismaCompanyStatus,
  Prisma,
} from '@prisma/client';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateCompanyContactDto,
  CreateCompanyDto,
  UpdateCompanyDto,
} from './dto/company.dto';

export interface ListCompaniesQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: CompanyStatus;
}

const COMPANY_INCLUDE = {
  marketingOfficer: { select: { id: true, fullName: true } },
  contacts: { orderBy: [{ isPrimary: 'desc' as const }, { createdAt: 'asc' as const }] },
  _count: { select: { contacts: true, sampleRequests: true } },
} satisfies Prisma.CompanyInclude;

type CompanyWithRelations = Prisma.CompanyGetPayload<{
  include: typeof COMPANY_INCLUDE;
}>;

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListCompaniesQuery,
    actor: AuthenticatedRequestUser,
  ): Promise<PaginatedResult<CompanyRecord>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.CompanyWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as PrismaCompanyStatus } : {}),
      ...(actor.rolePreset === 'MARKETING'
        ? {
            OR: [
              { marketingOfficerId: actor.userId },
              { marketingOfficerId: null },
            ],
          }
        : {}),
      ...(search
        ? {
            AND: [
              {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { country: { contains: search, mode: 'insensitive' } },
                  {
                    contacts: {
                      some: {
                        OR: [
                          { name: { contains: search, mode: 'insensitive' } },
                          { phone: { contains: search, mode: 'insensitive' } },
                        ],
                      },
                    },
                  },
                ],
              },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.company.count({ where }),
      this.prisma.company.findMany({
        where,
        include: COMPANY_INCLUDE,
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

  async findById(
    id: string,
    actor: AuthenticatedRequestUser,
  ): Promise<CompanyDetailRecord> {
    const company = await this.prisma.company.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(actor.rolePreset === 'MARKETING'
          ? {
              OR: [
                { marketingOfficerId: actor.userId },
                { marketingOfficerId: null },
              ],
            }
          : {}),
      },
      include: COMPANY_INCLUDE,
    });

    if (!company) {
      throw new NotFoundException('Company not found.');
    }

    return {
      ...this.toRecord(company),
      contacts: company.contacts.map((contact) => this.toContactRecord(contact)),
    };
  }

  async create(
    dto: CreateCompanyDto,
    actor: AuthenticatedRequestUser,
  ): Promise<CompanyDetailRecord> {
    const assignedOfficerId =
      dto.marketingOfficerId !== undefined
        ? dto.marketingOfficerId
        : actor.rolePreset === 'MARKETING'
          ? actor.userId
          : null;

    const created = await this.prisma.company.create({
      data: {
        name: dto.name,
        country: dto.country ?? 'Bangladesh',
        website: dto.website ?? null,
        address: dto.address ?? null,
        creditLimitUsd: dto.creditLimitUsd ?? null,
        marketingOfficerId: assignedOfficerId,
        contacts: {
          create: {
            name: dto.primaryContact.name,
            designation: dto.primaryContact.designation ?? null,
            phone: dto.primaryContact.phone,
            email: dto.primaryContact.email ?? null,
            isPrimary: true,
          },
        },
      },
      include: COMPANY_INCLUDE,
    });

    return {
      ...this.toRecord(created),
      contacts: created.contacts.map((contact) => this.toContactRecord(contact)),
    };
  }

  async update(
    id: string,
    dto: UpdateCompanyDto,
    actor: AuthenticatedRequestUser,
  ): Promise<CompanyDetailRecord> {
    await this.findById(id, actor);

    const updated = await this.prisma.company.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.country !== undefined ? { country: dto.country } : {}),
        ...(dto.website !== undefined ? { website: dto.website } : {}),
        ...(dto.address !== undefined ? { address: dto.address } : {}),
        ...(dto.creditLimitUsd !== undefined
          ? { creditLimitUsd: dto.creditLimitUsd }
          : {}),
        ...(dto.status !== undefined
          ? { status: dto.status as PrismaCompanyStatus }
          : {}),
        ...(dto.marketingOfficerId !== undefined
          ? { marketingOfficerId: dto.marketingOfficerId }
          : {}),
      },
      include: COMPANY_INCLUDE,
    });

    return {
      ...this.toRecord(updated),
      contacts: updated.contacts.map((contact) => this.toContactRecord(contact)),
    };
  }

  async addContact(
    companyId: string,
    dto: CreateCompanyContactDto,
    actor: AuthenticatedRequestUser,
  ): Promise<CompanyContactRecord> {
    await this.findById(companyId, actor);

    const contact = await this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary) {
        await tx.companyContact.updateMany({
          where: { companyId, isPrimary: true },
          data: { isPrimary: false },
        });
      }

      return tx.companyContact.create({
        data: {
          companyId,
          name: dto.name,
          designation: dto.designation ?? null,
          phone: dto.phone,
          email: dto.email ?? null,
          isPrimary: dto.isPrimary ?? false,
        },
      });
    });

    return this.toContactRecord(contact);
  }

  async removeContact(
    companyId: string,
    contactId: string,
    actor: AuthenticatedRequestUser,
  ): Promise<{ deleted: true }> {
    const company = await this.findById(companyId, actor);
    const target = company.contacts.find((c) => c.id === contactId);
    if (!target) {
      throw new NotFoundException('Contact not found.');
    }
    if (company.contacts.length <= 1) {
      throw new BadRequestException(
        'A company must retain at least one contact person.',
      );
    }

    await this.prisma.companyContact.delete({ where: { id: contactId } });
    return { deleted: true };
  }

  private toRecord(row: CompanyWithRelations): CompanyRecord {
    const primary = row.contacts.find((c) => c.isPrimary) ?? row.contacts[0] ?? null;

    return {
      id: row.id,
      name: row.name,
      country: row.country,
      website: row.website,
      address: row.address,
      creditLimitUsd: row.creditLimitUsd !== null ? Number(row.creditLimitUsd) : null,
      status: row.status as CompanyStatus,
      marketingOfficerId: row.marketingOfficerId,
      marketingOfficerName: row.marketingOfficer?.fullName ?? null,
      primaryContact: primary ? this.toContactRecord(primary) : null,
      contactsCount: row._count.contacts,
      samplesCount: row._count.sampleRequests,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toContactRecord(contact: CompanyContact): CompanyContactRecord {
    return {
      id: contact.id,
      companyId: contact.companyId,
      name: contact.name,
      designation: contact.designation,
      phone: contact.phone,
      email: contact.email,
      isPrimary: contact.isPrimary,
      createdAt: contact.createdAt.toISOString(),
    };
  }
}
