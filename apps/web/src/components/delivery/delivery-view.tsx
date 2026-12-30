'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { DeliveryChallanRecord, DeliveryStatus } from '@expotrims/shared-types';
import { CheckCheck, Plus, Printer, QrCode, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { useGetDeliveryChallansQuery } from '@/store/api/delivery.api';
import { ChallanFormModal } from './challan-form-modal';
import { ReceiveChallanModal } from './receive-challan-modal';

type DeliveryTab = 'ALL' | DeliveryStatus;

const DELIVERY_TABS = [
  { value: 'ALL' as const, label: 'All Challans' },
  { value: 'IN_TRANSIT' as const, label: 'In Transit' },
  { value: 'DELIVERED' as const, label: 'Delivered' },
];

export function DeliveryView() {
  const [status, setStatus] = useState<DeliveryTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [receiveTarget, setReceiveTarget] =
    useState<DeliveryChallanRecord | null>(null);

  const { data, isLoading } = useGetDeliveryChallansQuery({
    page,
    limit: 15,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  const columns: readonly DataTableColumn<DeliveryChallanRecord>[] = [
    {
      key: 'challan',
      header: 'Challan / Gate Pass',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">
            {row.challanNumber}
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            {row.gatePassNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Buyer Company',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.companyName}</p>
          <p className="text-xs text-slate-500">
            {row.vehicleNumber ?? 'No vehicle'} {row.driverName ? `· ${row.driverName}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Dispatched Items',
      render: (row) => (
        <span className="text-xs text-slate-700">
          {row.items
            .map((i) => `${i.itemName} (${i.quantityDelivered} ${i.uom})`)
            .join(', ')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status.replace('_', ' ')}
          tone={row.status === 'DELIVERED' ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/print/challan/${row.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--erp-accent)] hover:underline"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Link>
          <Link
            href={`/print/label?${new URLSearchParams({
              code: row.challanNumber,
              title: row.companyName,
              subtitle: `Gate Pass: ${row.gatePassNumber}`,
              detail: row.items
                .map((i) => `${i.itemName} (${i.quantityDelivered} ${i.uom})`)
                .join(', '),
            }).toString()}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline"
          >
            <QrCode className="h-3.5 w-3.5" />
            Sticker
          </Link>
          {row.status === 'IN_TRANSIT' && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReceiveTarget(row)}
              className="px-2 py-1 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark received
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Delivery Challans &amp; Gate Passes
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Dispatch partial or full shipments, confirm buyer receipts, and print gate passes.
          </p>
        </div>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Challan
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter options={DELIVERY_TABS} value={status} onChange={(next) => { setStatus(next); setPage(1); }} />
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search challan, gate pass, or buyer..."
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
        emptyTitle="No delivery challans dispatched yet"
        emptyDescription="Click New Challan to dispatch approved order items with a Gate Pass."
      />

      <ChallanFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ReceiveChallanModal
        challan={receiveTarget}
        onClose={() => setReceiveTarget(null)}
      />
    </div>
  );
}
