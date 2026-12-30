'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  Factory,
  FlaskConical,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { formatTrimMoney } from '@/lib/utils';
import { useGetDashboardOverviewQuery } from '@/store/api/dashboard.api';
import { ActionNeededStrip } from './action-needed-strip';
import { KpiCard } from './kpi-card';
import { LowStockAlertsCard } from './low-stock-alerts-card';
import { PipelineStepper } from './pipeline-stepper';
import { ProductionDonut } from './production-donut';
import { RecentOrdersCard } from './recent-orders-card';

export function WorkspaceHome() {
  const { data, isLoading } = useGetDashboardOverviewQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Real-time overview of ExpoTrims Industries Ltd. orders, processing, production, and stock health.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/samples"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            New Sample
          </Link>
          <Link
            href="/orders/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--erp-accent)] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[var(--erp-accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Order
          </Link>
        </div>
      </div>

      {isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : (
        <>
          <ActionNeededStrip kpis={data.kpis} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Open Orders"
              value={data.kpis.openOrdersCount}
              subtitle={`${data.kpis.pendingApprovalCount} pending approval · ${formatTrimMoney(data.kpis.openOrdersValueUsd, 'USD', 2)}`}
              href="/orders"
              icon={ShoppingBag}
              tone="blue"
            />
            <KpiCard
              title="Active Samples"
              value={data.kpis.activeSamplesCount}
              subtitle="Requested, in dev & submitted"
              href="/samples"
              icon={FlaskConical}
              tone="emerald"
            />
            <KpiCard
              title="Production Running"
              value={data.kpis.runningProductionCount}
              subtitle={`${data.kpis.inTransitDeliveriesCount} challans in transit`}
              href="/production"
              icon={Factory}
              tone="amber"
            />
            <KpiCard
              title="Low-Stock RM Alerts"
              value={data.kpis.lowStockRmCount}
              subtitle="Shade/lot balances below reorder"
              href="/raw-materials"
              icon={AlertTriangle}
              tone={data.kpis.lowStockRmCount > 0 ? 'rose' : 'emerald'}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <PipelineStepper stages={data.pipeline} />
            <ProductionDonut slices={data.productionBreakdown} />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <RecentOrdersCard orders={data.recentOrders} />
            <LowStockAlertsCard alerts={data.lowStockAlerts} />
          </div>
        </>
      )}
    </div>
  );
}
