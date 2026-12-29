'use client';

import { useState, type FormEvent } from 'react';
import type { ProductionOrderRecord, ProductionStatus } from '@expotrims/shared-types';
import { CheckCircle2, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useGetProductionOrdersQuery,
  useRecordProductionOutputMutation,
} from '@/store/api/production.api';
import { ProductionFormModal } from './production-form-modal';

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
  const [goodQty, setGoodQty] = useState('');
  const [rejectedQty, setRejectedQty] = useState('0');
  const [logWastage, setLogWastage] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data, isLoading } = useGetProductionOrdersQuery({
    page,
    limit: 15,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });
  const [recordOutput, { isLoading: isSavingQc }] =
    useRecordProductionOutputMutation();

  async function handleQcSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!qcJob) return;
    setErrorMessage(null);
    try {
      await recordOutput({
        id: qcJob.id,
        body: {
          goodQty: Number(goodQty) || 0,
          rejectedQty: Number(rejectedQty) || 0,
          logRejectionToWastage: logWastage,
        },
      }).unwrap();
      setQcJob(null);
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not record QC output.'));
    }
  }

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
        <span className="text-xs font-semibold text-slate-800">
          {row.goodQty} / {row.targetQty} {row.uom} ({row.rejectedQty} rej)
        </span>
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
      header: 'QC Output',
      render: (row) =>
        row.status !== 'COMPLETED' && row.status !== 'CANCELLED' ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setQcJob(row);
              setGoodQty(String(Math.max(0, row.targetQty - row.goodQty)));
              setRejectedQty('0');
              setErrorMessage(null);
            }}
            className="px-2.5 py-1 text-xs"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Log QC
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Done</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Production &amp; QC
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage factory job cards, section output, QC rejections, and RM consumption.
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
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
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
        emptyDescription="Create a factory job card to track output and quality control."
      />

      <ProductionFormModal open={createOpen} onClose={() => setCreateOpen(false)} />

      <Modal
        open={Boolean(qcJob)}
        onClose={() => setQcJob(null)}
        size="md"
        title={`Log QC Output — ${qcJob?.jobNumber ?? ''}`}
      >
        <form onSubmit={handleQcSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Good Output Qty" type="number" min="0" step="0.01" value={goodQty} onChange={(e) => setGoodQty(e.target.value)} required />
            <InputField label="Rejected Qty" type="number" min="0" step="0.01" value={rejectedQty} onChange={(e) => setRejectedQty(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={logWastage} onChange={(e) => setLogWastage(e.target.checked)} className="h-3.5 w-3.5 accent-[var(--erp-accent)]" />
            <span>Automatically log rejected quantity to Wastage stock</span>
          </label>
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setQcJob(null)}>Cancel</Button>
            <Button type="submit" isLoading={isSavingQc}>Save QC Entry</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
