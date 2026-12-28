'use client';

import { useState } from 'react';
import {
  TRIM_UOM_LABELS,
  type SampleRequestRecord,
  type SampleStatus,
} from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { formatTrimMoney } from '@/lib/utils';
import { useGetSamplesQuery } from '@/store/api/samples.api';
import { SampleFormModal } from './sample-form-modal';

type SampleTab = 'ALL' | SampleStatus;

const SAMPLE_TABS = [
  { value: 'ALL' as const, label: 'All' },
  { value: 'REQUESTED' as const, label: 'Requested' },
  { value: 'IN_DEVELOPMENT' as const, label: 'In Dev' },
  { value: 'SUBMITTED' as const, label: 'Submitted' },
  { value: 'APPROVED' as const, label: 'Approved' },
];

function getSampleTone(status: SampleStatus) {
  if (status === 'APPROVED') return 'success' as const;
  if (status === 'REJECTED') return 'danger' as const;
  if (status === 'REVISION_NEEDED') return 'warning' as const;
  return 'neutral' as const;
}

export function SamplesView() {
  const [status, setStatus] = useState<SampleTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SampleRequestRecord | null>(null);

  const { data, isLoading } = useGetSamplesQuery({
    page,
    limit: 15,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  const columns: readonly DataTableColumn<SampleRequestRecord>[] = [
    {
      key: 'number',
      header: 'Sample #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">
            {row.sampleNumber}
          </p>
          <p className="text-xs text-slate-500">{row.styleNumber ?? 'No style'}</p>
        </div>
      ),
    },
    {
      key: 'buyer',
      header: 'Buyer / Brand',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.companyName}</p>
          <p className="text-xs text-slate-500">{row.endBuyer ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'item',
      header: 'Trim Item',
      render: (row) => (
        <div>
          <p className="text-sm text-slate-800">{row.itemName}</p>
          <p className="text-xs text-slate-500">
            {row.quantity} {TRIM_UOM_LABELS[row.uom]?.shortLabel ?? row.uom}
            {row.color ? ` · ${row.color}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'costing',
      header: 'Quoted Rate & Margin',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">
            {formatTrimMoney(row.quotedRateUsd, 'USD', 4)}
          </p>
          <p className="text-xs text-slate-500">Margin {row.marginPercent}%</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status.replace(/_/g, ' ')}
          tone={getSampleTone(row.status)}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setEditing(row);
            setModalOpen(true);
          }}
          className="px-2.5 py-1 text-xs"
        >
          Update
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Samples &amp; Costing
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage buyer sample requests, 4-decimal unit costing, and approval status.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Sample
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={SAMPLE_TABS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search sample, style, or buyer..."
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
        emptyTitle="No sample requests yet"
        emptyDescription="Create a buyer sample and costing sheet to start tracking approvals."
      />

      <SampleFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
