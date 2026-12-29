import type { LcStatus, LetterOfCreditRecord } from '@expotrims/shared-types';
import type { Prisma } from '@prisma/client';

export const LC_INCLUDE = {
  company: { select: { id: true, name: true, address: true } },
  beneficiaryAccount: {
    select: {
      id: true,
      name: true,
      bankName: true,
      branchName: true,
      accountNumber: true,
      swiftCode: true,
      routingNumber: true,
    },
  },
  piLinks: {
    include: {
      pi: {
        select: {
          id: true,
          piNumber: true,
          piValueUsd: true,
          piDate: true,
        },
      },
    },
  },
  amendments: {
    orderBy: { amendmentNo: 'asc' as const },
  },
  bills: {
    where: { deletedAt: null, status: { not: 'CANCELLED' as const } },
    select: {
      id: true,
      billNumber: true,
      billDate: true,
      totalAmount: true,
      challanLinks: {
        include: {
          challan: {
            select: {
              challanNumber: true,
              gatePassNumber: true,
              dispatchedAt: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.LetterOfCreditInclude;

export type LcWithRelations = Prisma.LetterOfCreditGetPayload<{
  include: typeof LC_INCLUDE;
}>;

export function mapLcRecord(row: LcWithRelations): LetterOfCreditRecord {
  const billedAmountUsd = Number(
    row.bills.reduce((sum, bill) => sum + Number(bill.totalAmount), 0).toFixed(2),
  );

  return {
    id: row.id,
    lcNumber: row.lcNumber,
    companyId: row.companyId,
    companyName: row.company.name,
    beneficiaryAccountId: row.beneficiaryAccountId,
    beneficiaryAccountName: row.beneficiaryAccount?.name ?? null,
    issuingBank: row.issuingBank,
    advisingBank: row.advisingBank,
    lcDate: row.lcDate.toISOString(),
    shipmentDate: row.shipmentDate ? row.shipmentDate.toISOString() : null,
    expiryDate: row.expiryDate ? row.expiryDate.toISOString() : null,
    tenorDays: row.tenorDays,
    maturityDate: row.maturityDate ? row.maturityDate.toISOString() : null,
    lcValueUsd: Number(row.lcValueUsd),
    status: row.status as LcStatus,
    docsSubmittedAt: row.docsSubmittedAt
      ? row.docsSubmittedAt.toISOString()
      : null,
    acceptedAt: row.acceptedAt ? row.acceptedAt.toISOString() : null,
    realizedAt: row.realizedAt ? row.realizedAt.toISOString() : null,
    realizedAmountUsd:
      row.realizedAmountUsd !== null ? Number(row.realizedAmountUsd) : null,
    remarks: row.remarks,
    linkedPis: row.piLinks.map((link) => ({
      piId: link.pi.id,
      piNumber: link.pi.piNumber,
      piValueUsd: Number(link.pi.piValueUsd),
      piDate: link.pi.piDate.toISOString(),
    })),
    amendments: row.amendments.map((item) => ({
      id: item.id,
      amendmentNo: item.amendmentNo,
      amendmentDate: item.amendmentDate.toISOString(),
      newLcValueUsd:
        item.newLcValueUsd !== null ? Number(item.newLcValueUsd) : null,
      newShipmentDate: item.newShipmentDate
        ? item.newShipmentDate.toISOString()
        : null,
      newExpiryDate: item.newExpiryDate
        ? item.newExpiryDate.toISOString()
        : null,
      summary: item.summary,
      createdAt: item.createdAt.toISOString(),
    })),
    billCount: row.bills.length,
    billedAmountUsd,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
