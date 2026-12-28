import { Injectable } from '@nestjs/common';
import type { Currency, OrganizationProfile } from '@expotrims/shared-types';
import { CurrencyCode, type Organization } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(): Promise<OrganizationProfile> {
    const existing = await this.prisma.organization.findFirst();
    if (existing) {
      return this.toProfile(existing);
    }

    const created = await this.prisma.organization.create({
      data: {
        name: 'ExpoTrims House',
        tagline: 'A House of Quality Accessories Solution',
        defaultCurrency: CurrencyCode.USD,
      },
    });
    return this.toProfile(created);
  }

  async updateProfile(dto: UpdateOrganizationDto): Promise<OrganizationProfile> {
    const current = await this.getProfile();
    const updated = await this.prisma.organization.update({
      where: { id: current.id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.tagline !== undefined ? { tagline: dto.tagline } : {}),
        ...(dto.headOfficeAddress !== undefined
          ? { headOfficeAddress: dto.headOfficeAddress }
          : {}),
        ...(dto.factoryAddress !== undefined
          ? { factoryAddress: dto.factoryAddress }
          : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
        ...(dto.website !== undefined ? { website: dto.website } : {}),
        ...(dto.binNumber !== undefined ? { binNumber: dto.binNumber } : {}),
        ...(dto.ercNumber !== undefined ? { ercNumber: dto.ercNumber } : {}),
        ...(dto.orderPrefix !== undefined ? { orderPrefix: dto.orderPrefix } : {}),
        ...(dto.piPrefix !== undefined ? { piPrefix: dto.piPrefix } : {}),
        ...(dto.billPrefix !== undefined ? { billPrefix: dto.billPrefix } : {}),
        ...(dto.defaultCurrency !== undefined
          ? { defaultCurrency: dto.defaultCurrency as CurrencyCode }
          : {}),
      },
    });

    return this.toProfile(updated);
  }

  private toProfile(org: Organization): OrganizationProfile {
    return {
      id: org.id,
      name: org.name,
      tagline: org.tagline,
      headOfficeAddress: org.headOfficeAddress,
      factoryAddress: org.factoryAddress,
      phone: org.phone,
      email: org.email,
      website: org.website,
      binNumber: org.binNumber,
      ercNumber: org.ercNumber,
      orderPrefix: org.orderPrefix,
      piPrefix: org.piPrefix,
      billPrefix: org.billPrefix,
      defaultCurrency: org.defaultCurrency as Currency,
      updatedAt: org.updatedAt.toISOString(),
    };
  }
}
