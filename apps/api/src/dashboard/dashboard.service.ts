import { Injectable } from '@nestjs/common';
import type {
  DashboardOverviewPayload,
  OrderStatus,
  ProductionStatus,
  TrimUom,
} from '@expotrims/shared-types';
import { PrismaService } from '../prisma/prisma.service';

const PRODUCTION_LABELS: Record<ProductionStatus, string> = {
  QUEUED: 'Queued',
  IN_PRODUCTION: 'In Production',
  ON_HOLD: 'On Hold',
  MATERIAL_SHORTAGE: 'Material Shortage',
  PARTIAL_COMPLETED: 'Partial Completed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(): Promise<DashboardOverviewPayload> {
    const [
      draftOrders,
      pendingOrders,
      approvedOrders,
      inProgressOrders,
      completedOrders,
      openOrderAgg,
      activeSamples,
      inTransitDeliveries,
      deliveredCount,
      productionGroups,
      recentOrdersRaw,
      rmLots,
    ] = await Promise.all([
      this.prisma.salesOrder.count({ where: { deletedAt: null, status: 'DRAFT' } }),
      this.prisma.salesOrder.count({ where: { deletedAt: null, status: 'PENDING_APPROVAL' } }),
      this.prisma.salesOrder.count({ where: { deletedAt: null, status: 'APPROVED' } }),
      this.prisma.salesOrder.count({ where: { deletedAt: null, status: 'IN_PROGRESS' } }),
      this.prisma.salesOrder.count({ where: { deletedAt: null, status: 'COMPLETED' } }),
      this.prisma.salesOrder.aggregate({
        where: {
          deletedAt: null,
          status: { in: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS'] },
        },
        _sum: { totalAmountUsd: true },
        _count: { id: true },
      }),
      this.prisma.sampleRequest.count({
        where: {
          deletedAt: null,
          status: { in: ['REQUESTED', 'IN_DEVELOPMENT', 'SUBMITTED'] },
        },
      }),
      this.prisma.deliveryChallan.count({ where: { status: 'IN_TRANSIT' } }),
      this.prisma.deliveryChallan.count({ where: { status: 'DELIVERED' } }),
      this.prisma.productionOrder.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      this.prisma.salesOrder.findMany({
        where: { deletedAt: null },
        include: { company: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      this.prisma.rawMaterialLot.findMany({
        include: { rmCatalogue: true },
        orderBy: { quantityOnHand: 'asc' },
        take: 40,
      }),
    ]);

    const prodMap = new Map<ProductionStatus, number>();
    for (const row of productionGroups) {
      prodMap.set(row.status as ProductionStatus, row._count.id);
    }

    const trackedStatuses: ProductionStatus[] = [
      'IN_PRODUCTION',
      'QUEUED',
      'PARTIAL_COMPLETED',
      'ON_HOLD',
      'MATERIAL_SHORTAGE',
    ];

    const productionBreakdown = trackedStatuses.map((status) => ({
      status,
      label: PRODUCTION_LABELS[status],
      count: prodMap.get(status) ?? 0,
    }));

    const runningProductionCount =
      (prodMap.get('IN_PRODUCTION') ?? 0) +
      (prodMap.get('QUEUED') ?? 0) +
      (prodMap.get('PARTIAL_COMPLETED') ?? 0);

    const lowStockAlerts = rmLots
      .filter((lot) => {
        const reorder = Number(lot.rmCatalogue.reorderLevel);
        return reorder > 0 && Number(lot.quantityOnHand) <= reorder;
      })
      .slice(0, 6)
      .map((lot) => ({
        id: lot.id,
        rmName: lot.rmCatalogue.name,
        color: lot.color,
        dyeLot: lot.dyeLot,
        uom: lot.uom as TrimUom,
        quantityOnHand: Number(lot.quantityOnHand),
        reorderLevel: Number(lot.rmCatalogue.reorderLevel),
      }));

    return {
      kpis: {
        openOrdersCount: openOrderAgg._count.id,
        pendingApprovalCount: pendingOrders,
        activeSamplesCount: activeSamples,
        runningProductionCount,
        inTransitDeliveriesCount: inTransitDeliveries,
        lowStockRmCount: lowStockAlerts.length,
        openOrdersValueUsd: Number(openOrderAgg._sum.totalAmountUsd ?? 0),
      },
      pipeline: [
        { key: 'draft', label: 'Drafts', count: draftOrders, href: '/orders' },
        { key: 'pending', label: 'Pending Approval', count: pendingOrders, href: '/orders' },
        {
          key: 'production',
          label: 'Approved / Active',
          count: approvedOrders + inProgressOrders,
          href: '/production',
        },
        { key: 'transit', label: 'In Transit', count: inTransitDeliveries, href: '/delivery' },
        {
          key: 'delivered',
          label: 'Delivered / Done',
          count: completedOrders + deliveredCount,
          href: '/delivery',
        },
      ],
      productionBreakdown,
      recentOrders: recentOrdersRaw.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        companyName: o.company.name,
        styleNumber: o.styleNumber,
        totalAmountUsd: Number(o.totalAmountUsd),
        status: o.status as OrderStatus,
        deliveryDate: o.deliveryDate ? o.deliveryDate.toISOString() : null,
      })),
      lowStockAlerts,
    };
  }
}
