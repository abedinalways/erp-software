'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { OrderStatus } from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { TabFilter } from '@/components/ui/tab-filter';
import { useGetOrdersQuery } from '@/store/api/orders.api';
import { ORDER_TABLE_COLUMNS } from './order-columns';

type OrderTab = 'ALL' | OrderStatus;

const ORDER_TABS = [
  { value: 'ALL' as const, label: 'All' },
  { value: 'DRAFT' as const, label: 'Drafts' },
  { value: 'PENDING_APPROVAL' as const, label: 'Pending' },
  { value: 'APPROVED' as const, label: 'Approved' },
  { value: 'COMPLETED' as const, label: 'Done' },
];

export function OrdersView() {
  const [status, setStatus] = useState<OrderTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useGetOrdersQuery({
    page,
    limit: 15,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Sales Orders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create draft or submitted work orders with 4-decimal pricing and grouped UOM totals.
          </p>
        </div>
        <Link
          href="/orders/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--erp-accent)] px-4 py-2 text-sm font-medium text-white shadow-xs hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          New Order
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={ORDER_TABS}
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
            placeholder="Search order #, PO, style, or buyer..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={ORDER_TABLE_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No sales orders yet"
        emptyDescription="Create your first sales order as a draft or submit it for approval."
      />
    </div>
  );
}
