'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Factory, PackageCheck, ShoppingCart } from 'lucide-react';
import type {
  OrderProcessingStage,
  ProcessingItemRecord,
} from '@expotrims/shared-types';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import {
  useAllocateInventoryMutation,
  useCompleteProcessingOrderMutation,
  useListProcessingItemsQuery,
} from '@/store/api/workflow.api';
import { RouteProductionModal } from './route-production-modal';
import { RoutePurchaseModal } from './route-purchase-modal';

type ProcessingTab = 'ALL' | OrderProcessingStage;

const PROCESSING_TABS = [
  { value: 'ALL' as const, label: 'All' },
  { value: 'ORDER_RECEIVED' as const, label: 'Order received' },
  { value: 'PURCHASE_PROCESSING' as const, label: 'Purchase' },
  { value: 'PRODUCTION_RUNNING' as const, label: 'Production' },
  { value: 'READY_FOR_DELIVERY' as const, label: 'Delivery' },
  { value: 'ISSUE_AFTER_DELIVERY' as const, label: 'Issue after delivery' },
];

const STAGE_LABELS: Record<OrderProcessingStage, string> = {
  ORDER_RECEIVED: 'Order received',
  PURCHASE_PROCESSING: 'Purchase processing',
  PRODUCTION_RUNNING: 'Production running',
  READY_FOR_DELIVERY: 'Ready for delivery',
  DELIVERED: 'Delivered',
  ISSUE_AFTER_DELIVERY: 'Issue after delivery',
};

export function ProcessingView() {
  const [stage, setStage] = useState<ProcessingTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [prodTarget, setProdTarget] = useState<ProcessingItemRecord | null>(null);
  const [purchaseTarget, setPurchaseTarget] = useState<ProcessingItemRecord | null>(null);

  const { data, isFetching } = useListProcessingItemsQuery({
    page,
    limit: 20,
    stage: stage === 'ALL' ? undefined : stage,
    search: search.trim() || undefined,
  });
  const [allocateStock] = useAllocateInventoryMutation();
  const [completeOrder] = useCompleteProcessingOrderMutation();

  const columns: readonly DataTableColumn<ProcessingItemRecord>[] = [
    {
      key: 'order',
      header: 'Order',
      render: (row) => (
        <div>
          <Link
            href={`/orders/${row.orderId}`}
            className="font-mono text-xs font-bold text-[var(--erp-accent)] hover:underline"
          >
            {row.orderNumber}
          </Link>
          <p className="text-[11px] text-slate-500">{row.factoryName}</p>
        </div>
      ),
    },
    {
      key: 'item',
      header: 'Item',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.itemName}</p>
          <p className="text-[11px] text-slate-500">
            {[row.color, row.measurement].filter(Boolean).join(' · ') || 'Standard'}
            {row.inStockQty > 0 && (
              <span className="ml-1.5 rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                {row.inStockQty} in stock
              </span>
            )}
          </p>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Ready / Ordered',
      className: 'px-4 py-3 text-right',
      render: (row) => (
        <div className="font-mono text-xs">
          <p className="font-semibold text-slate-900">
            {row.readyQty.toLocaleString()} / {row.orderedQty.toLocaleString()}{' '}
            <span className="text-[10px] text-slate-500">{row.uom}</span>
          </p>
          <p className="text-[10px] text-slate-400">
            Delivered: {row.deliveredQty.toLocaleString()}
          </p>
        </div>
      ),
    },
    {
      key: 'stage',
      header: 'Stage',
      render: (row) => (
        <StatusBadge
          label={STAGE_LABELS[row.stage]}
          tone={
            row.stage === 'DELIVERED' || row.stage === 'READY_FOR_DELIVERY'
              ? 'success'
              : row.stage === 'ISSUE_AFTER_DELIVERY'
                ? 'danger'
                : 'warning'
          }
        />
      ),
    },
    {
      key: 'actions',
      header: 'Routing Actions',
      className: 'px-4 py-3 text-right',
      render: (row) => {
        const remaining = Math.max(0, row.orderedQty - row.readyQty);
        return (
          <div className="flex flex-wrap justify-end gap-1.5">
            {row.stage === 'ORDER_RECEIVED' && remaining > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setProdTarget(row)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Factory className="h-3.5 w-3.5" />
                  Production
                </button>
                <button
                  type="button"
                  onClick={() => setPurchaseTarget(row)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Purchase
                </button>
              </>
            )}
            {remaining > 0 && row.inStockQty > 0 && (
              <button
                type="button"
                onClick={() =>
                  void allocateStock({
                    itemId: row.id,
                    body: { quantity: Math.min(remaining, row.inStockQty) },
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <PackageCheck className="h-3.5 w-3.5" />
                From stock
              </button>
            )}
            {row.canCompleteOrder && (
              <button
                type="button"
                onClick={() => void completeOrder(row.orderId)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Complete order
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Processing
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Route approved order items to Production, Purchase, or allocate directly from Finished Goods Inventory.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={PROCESSING_TABS}
          value={stage}
          onChange={(val) => {
            setStage(val);
            setPage(1);
          }}
        />
        <input
          type="search"
          placeholder="Order, factory, item..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500"
        />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isFetching}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No approved order items in processing"
        emptyDescription="Approve a sales order to bring its line items into the Processing routing board."
      />

      <RouteProductionModal
        item={prodTarget}
        onClose={() => setProdTarget(null)}
      />
      <RoutePurchaseModal
        item={purchaseTarget}
        onClose={() => setPurchaseTarget(null)}
      />
    </div>
  );
}
