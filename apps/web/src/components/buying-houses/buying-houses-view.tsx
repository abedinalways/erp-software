'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { BuyingHouseRecord, CompanyStatus } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { useListBuyingHousesQuery } from '@/store/api/workflow.api';
import { BuyingHouseModal } from './buying-house-modal';

type StatusTab = 'ALL' | CompanyStatus;

const TABS = [
  { value: 'ALL' as const, label: 'All' },
  { value: 'ACTIVE' as const, label: 'Active' },
  { value: 'INACTIVE' as const, label: 'Inactive' },
  { value: 'BLACKLISTED' as const, label: 'Blacklisted' },
];

const COLUMNS: readonly DataTableColumn<BuyingHouseRecord>[] = [
  {
    key: 'name',
    header: 'Buying house',
    render: (row) => (
      <div>
        <p className="text-xs font-bold text-slate-900">{row.name}</p>
        <p className="text-[11px] text-slate-500">{row.country}</p>
      </div>
    ),
  },
  {
    key: 'contact',
    header: 'Main contact',
    render: (row) => (
      <div>
        <p className="text-xs text-slate-800">{row.contactPerson ?? '—'}</p>
        <p className="text-[11px] text-slate-500">{row.phone ?? row.email ?? ''}</p>
      </div>
    ),
  },
  {
    key: 'orders',
    header: 'Orders',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-700">
        {row.orderCount}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <StatusBadge
        label={row.status}
        tone={
          row.status === 'ACTIVE'
            ? 'success'
            : row.status === 'BLACKLISTED'
              ? 'danger'
              : 'neutral'
        }
      />
    ),
  },
];

export function BuyingHousesView() {
  const [status, setStatus] = useState<StatusTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isFetching } = useListBuyingHousesQuery({
    page,
    limit: 20,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Buying houses
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage intermediary buying houses coordinating trims orders with RMG factories.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Add buying house
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={TABS}
          value={status}
          onChange={(val) => {
            setStatus(val);
            setPage(1);
          }}
        />
        <input
          type="search"
          placeholder="Search buying houses..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500"
        />
      </div>

      <DataTable
        columns={COLUMNS}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isFetching}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No buying houses added yet"
      />

      <BuyingHouseModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
