import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  CertificateHealth,
  ComplianceStandard,
  LabDipRecord,
  LabDipStatus,
  SupplierCertificateRecord,
} from '@expotrims/shared-types';
import type {
  ComplianceStandard as PrismaComplianceStandard,
  LabDipStatus as PrismaLabDipStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateLabDipDto,
  CreateSupplierCertificateDto,
  UpdateLabDipStatusDto,
} from './dto/manufacturing.dto';

@Injectable()
export class LabComplianceService {
  constructor(private readonly prisma: PrismaService) {}

  async listLabDips(status?: LabDipStatus): Promise<LabDipRecord[]> {
    const rows = await this.prisma.labDipApproval.findMany({
      where: status ? { status: status as PrismaLabDipStatus } : undefined,
      include: { company: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((row) => ({
      id: row.id,
      labDipCode: row.labDipCode,
      companyId: row.companyId,
      factoryName: row.company.name,
      buyerBrand: row.buyerBrand,
      styleNumber: row.styleNumber,
      colorName: row.colorName,
      pantoneRef: row.pantoneRef,
      shadeOption: row.shadeOption,
      status: row.status as LabDipStatus,
      submittedAt: row.submittedAt ? row.submittedAt.toISOString() : null,
      approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
      remarks: row.remarks,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async createLabDip(
    dto: CreateLabDipDto,
    actorId: string,
  ): Promise<LabDipRecord> {
    const year = new Date().getFullYear();
    const seq = (await this.prisma.labDipApproval.count()) + 1;
    const labDipCode = `LD-${year}-${String(seq).padStart(4, '0')}`;

    const created = await this.prisma.labDipApproval.create({
      data: {
        labDipCode,
        companyId: dto.companyId,
        buyerBrand: dto.buyerBrand?.trim() || null,
        styleNumber: dto.styleNumber?.trim() || null,
        colorName: dto.colorName.trim(),
        pantoneRef: dto.pantoneRef?.trim() || null,
        shadeOption: dto.shadeOption?.trim() || 'Shade A',
        remarks: dto.remarks?.trim() || null,
        createdById: actorId,
      },
      include: { company: { select: { name: true } } },
    });

    return {
      id: created.id,
      labDipCode: created.labDipCode,
      companyId: created.companyId,
      factoryName: created.company.name,
      buyerBrand: created.buyerBrand,
      styleNumber: created.styleNumber,
      colorName: created.colorName,
      pantoneRef: created.pantoneRef,
      shadeOption: created.shadeOption,
      status: created.status as LabDipStatus,
      submittedAt: null,
      approvedAt: null,
      remarks: created.remarks,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async updateLabDipStatus(
    id: string,
    dto: UpdateLabDipStatusDto,
  ): Promise<LabDipRecord> {
    const existing = await this.prisma.labDipApproval.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Lab-dip record not found.');
    }

    const now = new Date();
    const updated = await this.prisma.labDipApproval.update({
      where: { id },
      data: {
        status: dto.status as PrismaLabDipStatus,
        ...(dto.shadeOption ? { shadeOption: dto.shadeOption.trim() } : {}),
        ...(dto.remarks !== undefined
          ? { remarks: dto.remarks.trim() || null }
          : {}),
        ...(dto.status === 'SUBMITTED' && !existing.submittedAt
          ? { submittedAt: now }
          : {}),
        ...(dto.status === 'APPROVED' ? { approvedAt: now } : {}),
      },
      include: { company: { select: { name: true } } },
    });

    return {
      id: updated.id,
      labDipCode: updated.labDipCode,
      companyId: updated.companyId,
      factoryName: updated.company.name,
      buyerBrand: updated.buyerBrand,
      styleNumber: updated.styleNumber,
      colorName: updated.colorName,
      pantoneRef: updated.pantoneRef,
      shadeOption: updated.shadeOption,
      status: updated.status as LabDipStatus,
      submittedAt: updated.submittedAt ? updated.submittedAt.toISOString() : null,
      approvedAt: updated.approvedAt ? updated.approvedAt.toISOString() : null,
      remarks: updated.remarks,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async listCertificates(
    supplierId?: string,
  ): Promise<SupplierCertificateRecord[]> {
    const rows = await this.prisma.supplierCertificate.findMany({
      where: supplierId ? { supplierId } : undefined,
      include: { supplier: { select: { name: true } } },
      orderBy: { expiresAt: 'asc' },
    });

    const now = Date.now();
    return rows.map((row) => {
      const daysUntilExpiry = Math.ceil(
        (row.expiresAt.getTime() - now) / (1000 * 60 * 60 * 24),
      );
      const health: CertificateHealth =
        daysUntilExpiry < 0
          ? 'EXPIRED'
          : daysUntilExpiry <= 30
            ? 'EXPIRING_SOON'
            : 'VALID';

      return {
        id: row.id,
        supplierId: row.supplierId,
        supplierName: row.supplier.name,
        standard: row.standard as ComplianceStandard,
        certificateNo: row.certificateNo,
        issuedBy: row.issuedBy,
        validFrom: row.validFrom ? row.validFrom.toISOString() : null,
        expiresAt: row.expiresAt.toISOString(),
        daysUntilExpiry,
        health,
        notes: row.notes,
      };
    });
  }

  async addCertificate(
    dto: CreateSupplierCertificateDto,
  ): Promise<SupplierCertificateRecord> {
    const created = await this.prisma.supplierCertificate.create({
      data: {
        supplierId: dto.supplierId,
        standard: dto.standard as PrismaComplianceStandard,
        certificateNo: dto.certificateNo.trim(),
        issuedBy: dto.issuedBy?.trim() || null,
        validFrom: dto.validFrom ? new Date(dto.validFrom) : null,
        expiresAt: new Date(dto.expiresAt),
        notes: dto.notes?.trim() || null,
      },
      include: { supplier: { select: { name: true } } },
    });

    const daysUntilExpiry = Math.ceil(
      (created.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    const health: CertificateHealth =
      daysUntilExpiry < 0
        ? 'EXPIRED'
        : daysUntilExpiry <= 30
          ? 'EXPIRING_SOON'
          : 'VALID';

    return {
      id: created.id,
      supplierId: created.supplierId,
      supplierName: created.supplier.name,
      standard: created.standard as ComplianceStandard,
      certificateNo: created.certificateNo,
      issuedBy: created.issuedBy,
      validFrom: created.validFrom ? created.validFrom.toISOString() : null,
      expiresAt: created.expiresAt.toISOString(),
      daysUntilExpiry,
      health,
      notes: created.notes,
    };
  }

  async deleteCertificate(id: string): Promise<{ deleted: true }> {
    await this.prisma.supplierCertificate.delete({ where: { id } });
    return { deleted: true };
  }
}
