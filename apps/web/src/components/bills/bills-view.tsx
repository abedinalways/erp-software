'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Banknote, FileText, Plus, XCircle } from 'lucide-react';
import type { BillStatus, BuyerBillRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import {
  useCancelBuyerBillMutation,
  useListBuyerBillsQuery,
} from '@/store/api/commercial.api';
import { BillFormModal } from './bill-form-modal';
import { BillPaymentModal } from './bill-payment-modal';

type BillTab = 'ALL' | BillStatus;

const BILL_TABS = [
  { value: 'ALL' as const, label: 'All Bills' },
  { value: 'UNPAID' as const, label: 'Unpaid' },
  { value: 'PARTIAL' as const, label: 'Partial' },
  { value: 'PAID' as const, label: 'Paid' },
  { value: 'CANCELLED' as const, label: 'Cancelled' },
];

const STATUS_TONE: Record<BillStatus, 'warning' | 'success' | 'neutral'> = {
  UNPAID: 'warning',
  PARTIAL: 'warning',
  PAID: 'success',
  CANCELLED: 'neutral',
};

export function BillsView() {
  const [statusTab, setStatusTab] = useState<BillTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<BuyerBillRecord | null>(null);

  const { data, isFetching } = useListBuyerBillsQuery({
    page,
    limit: 15,
    status: statusTab === 'ALL' ? undefined : statusTab,
    search: search.trim() || undefined,
  });
  const [cancelBill] = useCancelBuyerBillMutation();

  const columns: readonly DataTableColumn<BuyerBillRecord>[] = [
    {
      key: 'billNumber',
      header: 'Bill #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-slate-900">
            {row.billNumber}
          </p>
          <p className="text-[11px] text-slate-500">
            {row.billType === 'LC_COMMERCIAL' ? 'L/C Commercial' : 'Cash Invoice'}
            {row.lcNumber ? ` · ${row.lcNumber}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'buyer',
      header: 'Buyer & Challans',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.companyName}</p>
          <p className="text-[11px] text-slate-500">
            {row.challans.map((c) => c.challanNumber).join(', ') || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'amounts',
      header: 'Total / Paid / Due',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <div className="font-mono text-xs">
          <p className="font-bold text-slate-900">
            {row.currency}{' '}
            {row.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-500">
            Due: {row.currency}{' '}
            {row.dueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge label={row.status} tone={STATUS_TONE[row.status]} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <Link
            href={`/print/mushak/${row.id}`}
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5" />
            Mushak 6.3
          </Link>
          {(row.status === 'UNPAID' || row.status === 'PARTIAL') && (
            <button
              type="button"
              onClick={() => setPaymentTarget(row)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              <Banknote className="h-3.5 w-3.5" />
              Receive
            </button>
          )}
          {row.status === 'UNPAID' && row.paidAmount === 0 && (
            <button
              type="button"
              onClick={() => void cancelBill(row.id)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel
            </button>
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
            Buyer Bills &amp; Commercial Invoices
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Bill unbilled delivered challans against Master L/Cs or Cash Invoices and post receipts directly to Bank/MFS/Cash.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Generate Buyer Bill
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={BILL_TABS}
          value={statusTab}
          onChange={(val) => {
            setStatusTab(val);
            setPage(1);
          }}
        />
        <input
          type="search"
          placeholder="Search bill #, buyer, L/C #..."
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
        emptyTitle="No buyer bills generated yet"
      />

      <BillFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <BillPaymentModal
        bill={paymentTarget}
        onClose={() => setPaymentTarget(null)}
      />
    </div>
  );
}
