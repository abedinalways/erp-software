'use client';

import { useState } from 'react';
import type { PurchaseKind, PurchaseOrderRecord } from '@expotrims/shared-types';
import { PackageCheck, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { formatTrimMoney } from '@/lib/utils';
import {
  useGetPurchasesQuery,
  useReceivePurchaseMutation,
} from '@/store/api/purchases.api';
import { PurchaseFormModal } from './purchase-form-modal';

type KindTab = 'ALL' | PurchaseKind;

const KIND_TABS = [
  { value: 'ALL' as const, label: 'All POs' },
  { value: 'RAW_MATERIAL' as const, label: 'Raw Materials' },
  { value: 'FINISHED_ITEM' as const, label: 'Finished Trims' },
];

export function PurchasesView() {
  const [kind, setKind] = useState<KindTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useGetPurchasesQuery({
    page,
    limit: 15,
    kind: kind === 'ALL' ? undefined : kind,
    search: search.trim() || undefined,
  });
  const [receivePurchase, { isLoading: isReceiving }] =
    useReceivePurchaseMutation();

  async function receiveAllRemaining(po: PurchaseOrderRecord) {
    const pendingItems = po.items
      .filter((i) => i.quantityOrdered > i.quantityReceived)
      .map((i) => ({
        purchaseItemId: i.id,
        receiveQty: Number((i.quantityOrdered - i.quantityReceived).toFixed(2)),
        dyeLot: i.dyeLot,
      }));
    if (pendingItems.length === 0) return;
    await receivePurchase({ id: po.id, body: { items: pendingItems } });
  }

  const columns: readonly DataTableColumn<PurchaseOrderRecord>[] = [
    {
      key: 'po',
      header: 'PO #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">
            {row.poNumber}
          </p>
          <p className="text-xs text-slate-500">{row.kind.replace('_', ' ')}</p>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.supplierName}</span>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) => (
        <span className="text-xs text-slate-700">
          {row.items
            .map((i) => `${i.itemName} (${i.quantityReceived}/${i.quantityOrdered} ${i.uom})`)
            .join(', ')}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      render: (row) => (
        <span className="font-semibold text-slate-900">
          {formatTrimMoney(row.totalAmount, row.currency, 2)}{' '}
          <span className="text-xs font-normal text-slate-500">{row.currency}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status.replace(/_/g, ' ')}
          tone={row.status === 'RECEIVED' ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'GRN',
      render: (row) =>
        row.status !== 'RECEIVED' && row.status !== 'CANCELLED' ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isReceiving}
            onClick={() => void receiveAllRemaining(row)}
            className="px-2.5 py-1 text-xs"
          >
            <PackageCheck className="h-3.5 w-3.5" />
            Receive GRN
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Completed</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Purchases &amp; GRN
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Currency-explicit purchase orders with atomic color/lot stock receipt.
          </p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New Purchase
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={KIND_TABS}
          value={kind}
          onChange={(next) => {
            setKind(next);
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
            placeholder="Search PO # or supplier..."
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
        emptyTitle="No purchase orders yet"
        emptyDescription="Create a raw material or finished trim PO to start receiving stock."
      />

      <PurchaseFormModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
