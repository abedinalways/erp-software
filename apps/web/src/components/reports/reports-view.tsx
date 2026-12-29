'use client';

import type {
  JobProfitabilityRow,
  TopBuyerSummary,
} from '@expotrims/shared-types';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetExecutiveMisQuery } from '@/store/api/reports.api';
import { ExportToolbar } from './export-toolbar';
import { MisKpiStrip } from './mis-kpi-strip';

const TOP_BUYER_COLUMNS: readonly DataTableColumn<TopBuyerSummary>[] = [
  {
    key: 'buyer',
    header: 'Buyer Company',
    render: (row) => (
      <span className="text-xs font-bold text-slate-900">{row.companyName}</span>
    ),
  },
  {
    key: 'orders',
    header: 'Orders',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-slate-700">{row.orderCount}</span>
    ),
  },
  {
    key: 'orderVal',
    header: 'Order Value (USD)',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-900">
        ${row.totalOrderValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'billed',
    header: 'Billed / Realized (USD)',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-emerald-700">
        ${row.realizedUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}{' '}
        / ${row.billedUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
];

const JOB_COLUMNS: readonly DataTableColumn<JobProfitabilityRow>[] = [
  {
    key: 'order',
    header: 'Order & Buyer',
    render: (row) => (
      <div>
        <p className="font-mono text-xs font-bold text-slate-900">
          {row.orderNumber}
        </p>
        <p className="text-[11px] text-slate-500">
          {row.companyName}
          {row.styleNumber ? ` · ${row.styleNumber}` : ''}
        </p>
      </div>
    ),
  },
  {
    key: 'value',
    header: 'Order Value',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-900">
        ${row.orderValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'qc',
    header: 'QC Good / Reject',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-slate-700">
        {row.goodQty} / {row.rejectedQty}
      </span>
    ),
  },
  {
    key: 'yield',
    header: 'QC Yield',
    render: (row) => (
      <StatusBadge
        label={`${row.yieldPercent}%`}
        tone={
          row.yieldPercent >= 95
            ? 'success'
            : row.yieldPercent >= 85
              ? 'warning'
              : 'danger'
        }
      />
    ),
  },
];

export function ReportsView() {
  const { data, isLoading } = useGetExecutiveMisQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Executive MIS Reports &amp; Exports
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Real-time order book, L/C exposure, QC production yield, and 1-click Excel/CSV exports.
          </p>
        </div>
        <ExportToolbar />
      </div>

      {data && <MisKpiStrip kpis={data.kpis} />}

      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Top Buyer Performance
        </h2>
        <DataTable
          columns={TOP_BUYER_COLUMNS}
          rows={data?.topBuyers ?? []}
          rowKey={(row) => row.companyId}
          isLoading={isLoading}
          emptyTitle="No buyer activity recorded yet"
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Order Value &amp; Production QC Yield
        </h2>
        <DataTable
          columns={JOB_COLUMNS}
          rows={data?.jobProfitability ?? []}
          rowKey={(row) => row.orderId}
          isLoading={isLoading}
          emptyTitle="No production orders recorded yet"
        />
      </div>
    </div>
  );
}
