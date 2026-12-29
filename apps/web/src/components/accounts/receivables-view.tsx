'use client';

import Link from 'next/link';
import { AlertTriangle, ArrowDownLeft, ReceiptText } from 'lucide-react';
import type { BuyerReceivableRow } from '@expotrims/shared-types';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetReceivablesOverviewQuery } from '@/store/api/accounts.api';

const COLUMNS: readonly DataTableColumn<BuyerReceivableRow>[] = [
  {
    key: 'buyer',
    header: 'Buyer Company',
    render: (row) => (
      <div>
        <p className="text-xs font-bold text-slate-900">{row.companyName}</p>
        <p className="text-[11px] text-slate-500">
          {row.billCount} bill(s) · {row.currency}
        </p>
      </div>
    ),
  },
  {
    key: 'billed',
    header: 'Billed / Paid',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <div className="font-mono text-xs">
        <p className="text-slate-800">
          {row.totalBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
        <p className="text-[11px] text-emerald-700">
          Paid: {row.totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>
    ),
  },
  {
    key: 'outstanding',
    header: 'Outstanding',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-bold text-slate-900">
        {row.currency}{' '}
        {row.outstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'aging30',
    header: '0–30d',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-slate-600">
        {row.aging.days0to30.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'aging60',
    header: '31–60d',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-amber-700">
        {row.aging.days31to60.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'aging90',
    header: '61–90d / 90+',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-rose-700">
        {(row.aging.days61to90 + row.aging.days90Plus).toLocaleString(undefined, {
          minimumFractionDigits: 2,
        })}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Health',
    render: (row) => (
      <StatusBadge
        label={row.overdueCount > 0 ? `${row.overdueCount} Overdue` : 'Current'}
        tone={row.overdueCount > 0 ? 'danger' : 'success'}
      />
    ),
  },
];

export function ReceivablesView() {
  const { data, isLoading } = useGetReceivablesOverviewQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Buyer Receivables &amp; AR Aging
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Real-time buyer outstanding balances segmented into 30/60/90+ day aging buckets.
          </p>
        </div>
        <Link
          href="/bills"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--erp-accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--erp-accent-hover)]"
        >
          <ReceiptText className="h-4 w-4" />
          Manage Buyer Bills
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Receivable (USD)
            </span>
            <ArrowDownLeft className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ${(data?.totalOutstandingUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Receivable (BDT)
            </span>
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ৳{(data?.totalOutstandingBdt ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Overdue Buyer Bills
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-700">
            {data?.overdueBillCount ?? 0}
          </p>
        </div>
      </div>

      <DataTable
        columns={COLUMNS}
        rows={data?.rows ?? []}
        rowKey={(row) => `${row.companyId}-${row.currency}`}
        isLoading={isLoading}
        emptyTitle="No buyer receivables yet"
        emptyDescription="Generate buyer bills from delivered challans to track receivables and aging."
      />
    </div>
  );
}
