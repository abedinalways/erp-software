import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  BondRegisterSummary,
  ExecutiveMisReport,
  JobProfitabilityRow,
  ReportExportDataset,
  TopBuyerSummary,
} from '@expotrims/shared-types';
import { AccountsService } from '../accounts/accounts.service';
import { PrismaService } from '../prisma/prisma.service';
import { toCsvString } from './csv.util';

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountsService: AccountsService,
  ) {}

  async getExecutiveMis(): Promise<ExecutiveMisReport> {
    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const [
      orders,
      buyerBills,
      lcs,
      supplierBills,
      monthlyExpenses,
      bankAccounts,
    ] = await Promise.all([
      this.prisma.salesOrder.findMany({
        where: { deletedAt: null, status: { notIn: ['CANCELLED', 'REJECTED'] } },
        include: {
          company: { select: { id: true, name: true } },
          items: {
            include: {
              productionOrders: {
                select: { goodQty: true, rejectedQty: true },
              },
            },
          },
        },
        orderBy: { orderDate: 'desc' },
        take: 100,
      }),
      this.prisma.buyerBill.findMany({
        where: { deletedAt: null, status: { not: 'CANCELLED' } },
        include: { company: { select: { id: true, name: true } } },
      }),
      this.prisma.letterOfCredit.findMany({
        where: { deletedAt: null, status: { not: 'REALIZED' } },
        select: { lcValueUsd: true },
      }),
      this.prisma.supplierBill.findMany({
        where: { deletedAt: null, status: { not: 'CANCELLED' } },
        select: { currency: true, totalAmount: true, paidAmount: true },
      }),
      this.prisma.expense.findMany({
        where: { deletedAt: null, expenseDate: { gte: monthStart } },
        select: { currency: true, amount: true },
      }),
      this.prisma.bankAccount.findMany({
        where: { deletedAt: null, isActive: true },
        select: { currency: true, currentBalance: true },
      }),
    ]);

    const buyerMap = new Map<string, TopBuyerSummary>();
    const jobProfitability: JobProfitabilityRow[] = [];
    let totalOrderValueUsd = 0;

    for (const order of orders) {
      const value = Number(order.totalAmountUsd);
      totalOrderValueUsd = Number((totalOrderValueUsd + value).toFixed(2));

      let goodQty = 0;
      let rejectedQty = 0;
      for (const item of order.items) {
        for (const prod of item.productionOrders) {
          goodQty += Number(prod.goodQty);
          rejectedQty += Number(prod.rejectedQty);
        }
      }
      const totalProduced = goodQty + rejectedQty;
      const yieldPercent =
        totalProduced > 0
          ? Number(((goodQty / totalProduced) * 100).toFixed(2))
          : 100;

      jobProfitability.push({
        orderId: order.id,
        orderNumber: order.orderNumber,
        companyName: order.company.name,
        styleNumber: order.styleNumber,
        status: order.status,
        orderValueUsd: value,
        goodQty: Number(goodQty.toFixed(2)),
        rejectedQty: Number(rejectedQty.toFixed(2)),
        yieldPercent,
        orderDate: order.orderDate.toISOString(),
      });

      const existing = buyerMap.get(order.companyId) ?? {
        companyId: order.companyId,
        companyName: order.company.name,
        orderCount: 0,
        totalOrderValueUsd: 0,
        billedUsd: 0,
        realizedUsd: 0,
      };
      existing.orderCount += 1;
      existing.totalOrderValueUsd = Number(
        (existing.totalOrderValueUsd + value).toFixed(2),
      );
      buyerMap.set(order.companyId, existing);
    }

    let totalBilledUsd = 0;
    let totalRealizedUsd = 0;

    for (const bill of buyerBills) {
      if (bill.currency !== 'USD') continue;
      const billed = Number(bill.totalAmount);
      const paid = Number(bill.paidAmount);
      totalBilledUsd = Number((totalBilledUsd + billed).toFixed(2));
      totalRealizedUsd = Number((totalRealizedUsd + paid).toFixed(2));

      const existing = buyerMap.get(bill.companyId) ?? {
        companyId: bill.companyId,
        companyName: bill.company.name,
        orderCount: 0,
        totalOrderValueUsd: 0,
        billedUsd: 0,
        realizedUsd: 0,
      };
      existing.billedUsd = Number((existing.billedUsd + billed).toFixed(2));
      existing.realizedUsd = Number((existing.realizedUsd + paid).toFixed(2));
      buyerMap.set(bill.companyId, existing);
    }

    const activeLcValueUsd = Number(
      lcs.reduce((sum, lc) => sum + Number(lc.lcValueUsd), 0).toFixed(2),
    );
    const totalSupplierPayableBdt = Number(
      supplierBills
        .filter((b) => b.currency === 'BDT')
        .reduce(
          (sum, b) =>
            sum + Math.max(0, Number(b.totalAmount) - Number(b.paidAmount)),
          0,
        )
        .toFixed(2),
    );
    const monthlyExpensesBdt = Number(
      monthlyExpenses
        .filter((e) => e.currency === 'BDT')
        .reduce((sum, e) => sum + Number(e.amount), 0)
        .toFixed(2),
    );
    const cashAndBankBdt = Number(
      bankAccounts
        .filter((a) => a.currency === 'BDT')
        .reduce((sum, a) => sum + Number(a.currentBalance), 0)
        .toFixed(2),
    );
    const cashAndBankUsd = Number(
      bankAccounts
        .filter((a) => a.currency === 'USD')
        .reduce((sum, a) => sum + Number(a.currentBalance), 0)
        .toFixed(2),
    );

    const averageProductionYieldPct =
      jobProfitability.length > 0
        ? Number(
            (
              jobProfitability.reduce((sum, row) => sum + row.yieldPercent, 0) /
              jobProfitability.length
            ).toFixed(2),
          )
        : 100;

    const topBuyers = Array.from(buyerMap.values())
      .sort((a, b) => b.totalOrderValueUsd - a.totalOrderValueUsd)
      .slice(0, 10);

    return {
      generatedAt: now.toISOString(),
      kpis: {
        totalOrderValueUsd,
        totalBilledUsd,
        totalRealizedUsd,
        activeLcValueUsd,
        totalSupplierPayableBdt,
        monthlyExpensesBdt,
        cashAndBankBdt,
        cashAndBankUsd,
        averageProductionYieldPct,
      },
      topBuyers,
      jobProfitability: jobProfitability.slice(0, 25),
    };
  }

  async getBondRegister(): Promise<BondRegisterSummary> {
    const [lots, activeLcs] = await Promise.all([
      this.prisma.rawMaterialLot.findMany({
        include: {
          rmCatalogue: { select: { code: true, name: true } },
          movements: {
            select: { direction: true, quantity: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: [{ rmCatalogue: { name: 'asc' } }, { color: 'asc' }],
      }),
      this.prisma.letterOfCredit.findMany({
        where: { deletedAt: null, status: { not: 'REALIZED' } },
        select: { lcValueUsd: true },
      }),
    ]);

    const rows = lots.map((lot) => {
      let totalReceived = 0;
      let totalIssued = 0;
      for (const mv of lot.movements) {
        if (mv.direction === 'IN') {
          totalReceived += Number(mv.quantity);
        } else {
          totalIssued += Number(mv.quantity);
        }
      }
      const lastMv = lot.movements[0];
      return {
        rmLotId: lot.id,
        rmCode: lot.rmCatalogue.code,
        rmName: lot.rmCatalogue.name,
        color: lot.color,
        dyeLot: lot.dyeLot,
        uom: lot.uom,
        totalReceived: Number(totalReceived.toFixed(4)),
        totalIssued: Number(totalIssued.toFixed(4)),
        closingBalance: Number(Number(lot.quantityOnHand).toFixed(4)),
        lastMovementAt: lastMv ? lastMv.createdAt.toISOString() : null,
      };
    });

    return {
      generatedAt: new Date().toISOString(),
      activeExportLcCount: activeLcs.length,
      activeExportLcValueUsd: Number(
        activeLcs.reduce((sum, lc) => sum + Number(lc.lcValueUsd), 0).toFixed(2),
      ),
      totalLotsTracked: rows.length,
      rows,
    };
  }

  async exportCsv(
    dataset: ReportExportDataset,
  ): Promise<{ filename: string; content: string }> {
    const stamp = new Date().toISOString().slice(0, 10);

    if (dataset === 'job-profitability') {
      const mis = await this.getExecutiveMis();
      const content = toCsvString(
        [
          'Order Number',
          'Buyer',
          'Style',
          'Status',
          'Order Value (USD)',
          'Good Qty',
          'Rejected Qty',
          'Yield %',
          'Order Date',
        ],
        mis.jobProfitability.map((r) => [
          r.orderNumber,
          r.companyName,
          r.styleNumber ?? '',
          r.status,
          r.orderValueUsd,
          r.goodQty,
          r.rejectedQty,
          r.yieldPercent,
          r.orderDate.slice(0, 10),
        ]),
      );
      return { filename: `job-profitability-${stamp}.csv`, content };
    }

    if (dataset === 'ar-aging') {
      const ar = await this.accountsService.getReceivablesOverview();
      const content = toCsvString(
        [
          'Buyer',
          'Currency',
          'Bills',
          'Total Billed',
          'Total Paid',
          'Outstanding',
          '0-30 Days',
          '31-60 Days',
          '61-90 Days',
          '90+ Days',
          'Overdue Bills',
        ],
        ar.rows.map((r) => [
          r.companyName,
          r.currency,
          r.billCount,
          r.totalBilled,
          r.totalPaid,
          r.outstanding,
          r.aging.days0to30,
          r.aging.days31to60,
          r.aging.days61to90,
          r.aging.days90Plus,
          r.overdueCount,
        ]),
      );
      return { filename: `ar-aging-${stamp}.csv`, content };
    }

    if (dataset === 'buyer-bills') {
      const bills = await this.prisma.buyerBill.findMany({
        where: { deletedAt: null },
        include: {
          company: { select: { name: true } },
          lc: { select: { lcNumber: true } },
        },
        orderBy: { billDate: 'desc' },
      });
      const content = toCsvString(
        [
          'Bill #',
          'Buyer',
          'Type',
          'L/C #',
          'Currency',
          'Total',
          'Paid',
          'Status',
          'Bill Date',
        ],
        bills.map((b) => [
          b.billNumber,
          b.company.name,
          b.billType,
          b.lc?.lcNumber ?? '',
          b.currency,
          Number(b.totalAmount),
          Number(b.paidAmount),
          b.status,
          b.billDate.toISOString().slice(0, 10),
        ]),
      );
      return { filename: `buyer-bills-${stamp}.csv`, content };
    }

    if (dataset === 'expenses') {
      const expenses = await this.prisma.expense.findMany({
        where: { deletedAt: null },
        include: { bankAccount: { select: { name: true } } },
        orderBy: { expenseDate: 'desc' },
      });
      const content = toCsvString(
        [
          'Voucher #',
          'Category',
          'Title',
          'Currency',
          'Amount',
          'Account',
          'Reference',
          'Date',
        ],
        expenses.map((e) => [
          e.expenseNumber,
          e.category,
          e.title,
          e.currency,
          Number(e.amount),
          e.bankAccount?.name ?? '',
          e.reference ?? '',
          e.expenseDate.toISOString().slice(0, 10),
        ]),
      );
      return { filename: `expenses-${stamp}.csv`, content };
    }

    throw new BadRequestException('Unsupported report export dataset.');
  }
}
