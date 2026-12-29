import { Injectable } from '@nestjs/common';
import type {
  BuyerReceivableRow,
  Currency,
  PayablesOverview,
  ReceivablesOverview,
  SupplierPayableRow,
} from '@expotrims/shared-types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async getReceivablesOverview(): Promise<ReceivablesOverview> {
    const bills = await this.prisma.buyerBill.findMany({
      where: {
        deletedAt: null,
        status: { not: 'CANCELLED' },
      },
      include: {
        company: { select: { id: true, name: true } },
      },
    });

    const now = Date.now();
    const map = new Map<string, BuyerReceivableRow>();
    let totalOutstandingUsd = 0;
    let totalOutstandingBdt = 0;
    let overdueBillCount = 0;

    for (const bill of bills) {
      const currency = bill.currency as Currency;
      const total = Number(bill.totalAmount);
      const paid = Number(bill.paidAmount);
      const due = Math.max(0, Number((total - paid).toFixed(2)));
      const key = `${bill.companyId}:${currency}`;

      let row = map.get(key);
      if (!row) {
        row = {
          companyId: bill.companyId,
          companyName: bill.company.name,
          currency,
          billCount: 0,
          totalBilled: 0,
          totalPaid: 0,
          outstanding: 0,
          overdueCount: 0,
          aging: { days0to30: 0, days31to60: 0, days61to90: 0, days90Plus: 0 },
        };
        map.set(key, row);
      }

      row.billCount += 1;
      row.totalBilled = Number((row.totalBilled + total).toFixed(2));
      row.totalPaid = Number((row.totalPaid + paid).toFixed(2));
      row.outstanding = Number((row.outstanding + due).toFixed(2));

      if (due > 0) {
        if (currency === 'USD') {
          totalOutstandingUsd = Number((totalOutstandingUsd + due).toFixed(2));
        } else {
          totalOutstandingBdt = Number((totalOutstandingBdt + due).toFixed(2));
        }

        const refDate = bill.dueDate ?? bill.billDate;
        const ageDays = Math.max(
          0,
          Math.floor((now - refDate.getTime()) / (1000 * 60 * 60 * 24)),
        );
        if (bill.dueDate && bill.dueDate.getTime() < now) {
          row.overdueCount += 1;
          overdueBillCount += 1;
        }

        if (ageDays <= 30) {
          row.aging.days0to30 = Number((row.aging.days0to30 + due).toFixed(2));
        } else if (ageDays <= 60) {
          row.aging.days31to60 = Number((row.aging.days31to60 + due).toFixed(2));
        } else if (ageDays <= 90) {
          row.aging.days61to90 = Number((row.aging.days61to90 + due).toFixed(2));
        } else {
          row.aging.days90Plus = Number((row.aging.days90Plus + due).toFixed(2));
        }
      }
    }

    const rows = Array.from(map.values()).sort(
      (a, b) => b.outstanding - a.outstanding,
    );

    return {
      totalOutstandingUsd,
      totalOutstandingBdt,
      overdueBillCount,
      rows,
    };
  }

  async getPayablesOverview(): Promise<PayablesOverview> {
    const [bills, unbilledGrns] = await Promise.all([
      this.prisma.supplierBill.findMany({
        where: { deletedAt: null, status: { not: 'CANCELLED' } },
        include: { supplier: { select: { id: true, name: true } } },
      }),
      this.prisma.goodsReceipt.findMany({
        where: { isBilled: false },
        include: {
          purchaseOrder: {
            select: {
              supplierId: true,
              supplier: { select: { name: true } },
            },
          },
        },
      }),
    ]);

    const map = new Map<string, SupplierPayableRow>();
    let totalPayableBdt = 0;
    let totalPayableUsd = 0;
    let unbilledGrnBdt = 0;

    for (const bill of bills) {
      const currency = bill.currency as Currency;
      const total = Number(bill.totalAmount);
      const paid = Number(bill.paidAmount);
      const due = Math.max(0, Number((total - paid).toFixed(2)));
      const key = `${bill.supplierId}:${currency}`;

      let row = map.get(key);
      if (!row) {
        row = {
          supplierId: bill.supplierId,
          supplierName: bill.supplier.name,
          currency,
          billCount: 0,
          totalBilled: 0,
          totalPaid: 0,
          outstanding: 0,
          unbilledGrnCount: 0,
          unbilledGrnAmount: 0,
        };
        map.set(key, row);
      }

      row.billCount += 1;
      row.totalBilled = Number((row.totalBilled + total).toFixed(2));
      row.totalPaid = Number((row.totalPaid + paid).toFixed(2));
      row.outstanding = Number((row.outstanding + due).toFixed(2));

      if (currency === 'BDT') {
        totalPayableBdt = Number((totalPayableBdt + due).toFixed(2));
      } else {
        totalPayableUsd = Number((totalPayableUsd + due).toFixed(2));
      }
    }

    for (const grn of unbilledGrns) {
      const currency = grn.currency as Currency;
      const supplierId = grn.purchaseOrder.supplierId;
      const amount = Number(grn.receivedAmount);
      const key = `${supplierId}:${currency}`;

      let row = map.get(key);
      if (!row) {
        row = {
          supplierId,
          supplierName: grn.purchaseOrder.supplier.name,
          currency,
          billCount: 0,
          totalBilled: 0,
          totalPaid: 0,
          outstanding: 0,
          unbilledGrnCount: 0,
          unbilledGrnAmount: 0,
        };
        map.set(key, row);
      }

      row.unbilledGrnCount += 1;
      row.unbilledGrnAmount = Number((row.unbilledGrnAmount + amount).toFixed(2));
      if (currency === 'BDT') {
        unbilledGrnBdt = Number((unbilledGrnBdt + amount).toFixed(2));
      }
    }

    const rows = Array.from(map.values()).sort(
      (a, b) =>
        b.outstanding + b.unbilledGrnAmount - (a.outstanding + a.unbilledGrnAmount),
    );

    return {
      totalPayableBdt,
      totalPayableUsd,
      unbilledGrnCount: unbilledGrns.length,
      unbilledGrnBdt,
      rows,
    };
  }
}
