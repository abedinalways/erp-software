'use client';

import { useState } from 'react';
import type { ProductionOrderRecord, ProductionStatus } from '@expotrims/shared-types';
import { Boxes, CheckCircle2, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { useGetProductionOrdersQuery } from '@/store/api/production.api';
import { ConsumeRmModal } from './consume-rm-modal';
import { ProductionFormModal } from './production-form-modal';
import { QcOutputModal } from './qc-output-modal';

type ProdTab = 'ALL' | ProductionStatus;

const PROD_TABS = [
  { value: 'ALL' as const, label: 'All Jobs' },
  { value: 'QUEUED' as const, label: 'Queued' },
  { value: 'IN_PRODUCTION' as const, label: 'Running' },
  { value: 'PARTIAL_COMPLETED' as const, label: 'Partial' },
  { value: 'COMPLETED' as const, label: 'Completed' },
];

export function ProductionView() {
  const [status, setStatus] = useState<ProdTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [qcJob, setQcJob] = useState<ProductionOrderRecord | null>(null);
  const [rmJob, setRmJob] = useState<ProductionOrderRecord | null>(null);

  const { data, isLoading } = useGetProductionOrdersQuery({
    page,
    limit: 15,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  const columns: readonly DataTableColumn<ProductionOrderRecord>[] = [
    {
      key: 'job',
      header: 'Job Card #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">{row.jobNumber}</p>
          <p className="text-xs text-slate-500">{row.orderNumber ?? 'Make-to-Stock'}</p>
        </div>
      ),
    },
    {
      key: 'item',
      header: 'Trim & Section',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.itemName}</p>
          <p className="text-xs text-slate-500">
            {row.department} {row.machineName ? `· ${row.machineName}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Good / Target (Reject)',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-800 tabular-nums">
            {row.goodQty} / {row.targetQty} {row.uom} ({row.rejectedQty} rej)
          </p>
          <p className="text-[11px] text-slate-500">
            {row.rmConsumedCount} RM issue(s)
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status.replace(/_/g, ' ')}
          tone={row.status === 'COMPLETED' ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.status !== 'COMPLETED' && row.status !== 'CANCELLED' ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRmJob(row)}
              className="px-2.5 py-1 text-xs"
            >
              <Boxes className="h-3.5 w-3.5" />
              Issue RM
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setQcJob(row)}
              className="px-2.5 py-1 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Log QC
            </Button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Done</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Production &amp; QC
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage factory job cards, issue yarn from shade/dye lots, and record QC output.
          </p>
        </div>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Job Card
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter options={PROD_TABS} value={status} onChange={(next) => { setStatus(next); setPage(1); }} />
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search job #, trim, or machine..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No production job cards yet"
        emptyDescription="Create a factory job card to track output, RM consumption, and QC."
      />

      <ProductionFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ConsumeRmModal job={rmJob} onClose={() => setRmJob(null)} />
      <QcOutputModal job={qcJob} onClose={() => setQcJob(null)} />
    </div>
  );
}
