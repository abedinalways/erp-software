'use client';

import { useState } from 'react';
import { ArrowUpRight, Banknote, PackageCheck, Plus, XCircle } from 'lucide-react';
import type {
  SupplierBillRecord,
  SupplierPayableRow,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import {
  useCancelSupplierBillMutation,
  useGetPayablesOverviewQuery,
  useListSupplierBillsQuery,
} from '@/store/api/accounts.api';
import { SupplierBillFormModal } from './supplier-bill-form-modal';
import { SupplierPaymentModal } from './supplier-payment-modal';

type ViewTab = 'BILLS' | 'SUPPLIERS';

const VIEW_TABS = [
  { value: 'BILLS' as const, label: 'Supplier Bills' },
  { value: 'SUPPLIERS' as const, label: 'Payables by Supplier' },
];

const SUPPLIER_SUMMARY_COLUMNS: readonly DataTableColumn<SupplierPayableRow>[] = [
  {
    key: 'supplier',
    header: 'Supplier',
    render: (row) => (
      <span className="text-xs font-bold text-slate-900">{row.supplierName}</span>
    ),
  },
  {
    key: 'billed',
    header: 'Billed / Paid',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <div className="font-mono text-xs">
        <p>{row.currency} {row.totalBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        <p className="text-[11px] text-emerald-700">
          Paid: {row.totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>
    ),
  },
  {
    key: 'outstanding',
    header: 'Bill Due',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-bold text-rose-700">
        {row.currency} {row.outstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'unbilled',
    header: 'Unbilled GRN Accrual',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-amber-700">
        {row.unbilledGrnCount} GRN · {row.currency}{' '}
        {row.unbilledGrnAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
];

export function PayablesView() {
  const [viewTab, setViewTab] = useState<ViewTab>('BILLS');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<SupplierBillRecord | null>(null);

  const { data: overview, isLoading: loadingOverview } =
    useGetPayablesOverviewQuery();
  const { data: bills, isFetching: loadingBills } = useListSupplierBillsQuery({
    page,
    limit: 15,
  });
  const [cancelBill] = useCancelSupplierBillMutation();

  const billColumns: readonly DataTableColumn<SupplierBillRecord>[] = [
    {
      key: 'billNumber',
      header: 'Bill #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-slate-900">
            {row.billNumber}
          </p>
          <p className="text-[11px] text-slate-500">
            {row.supplierInvoiceNo ? `Inv: ${row.supplierInvoiceNo}` : 'GRN Linked'}
          </p>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier & GRNs',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.supplierName}</p>
          <p className="text-[11px] text-slate-500">
            {row.grns.map((g) => g.grnNumber).join(', ') || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'amounts',
      header: 'Total / Due',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <div className="font-mono text-xs">
          <p className="font-bold text-slate-900">
            {row.currency} {row.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-500">
            Due: {row.currency} {row.dueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          tone={
            row.status === 'PAID'
              ? 'success'
              : row.status === 'CANCELLED'
                ? 'neutral'
                : 'warning'
          }
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          {(row.status === 'UNPAID' || row.status === 'PARTIAL') && (
            <button
              type="button"
              onClick={() => setPayTarget(row)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Banknote className="h-3.5 w-3.5" />
              Pay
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Supplier Payables &amp; GRN Billing
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Convert unbilled Goods Receipts (GRNs) into Supplier Bills and settle payments directly from Bank/MFS/Cash.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Supplier Bill
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Payable (BDT)
            </span>
            <ArrowUpRight className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ৳{(overview?.totalPayableBdt ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Payable (USD)
            </span>
            <ArrowUpRight className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ${(overview?.totalPayableUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Unbilled GRNs ({overview?.unbilledGrnCount ?? 0})
            </span>
            <PackageCheck className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700">
            ৳{(overview?.unbilledGrnBdt ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <TabFilter options={VIEW_TABS} value={viewTab} onChange={setViewTab} />

      {viewTab === 'BILLS' ? (
        <DataTable
          columns={billColumns}
          rows={bills?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={loadingBills}
          meta={bills?.meta}
          onPageChange={setPage}
          emptyTitle="No supplier bills created yet"
        />
      ) : (
        <DataTable
          columns={SUPPLIER_SUMMARY_COLUMNS}
          rows={overview?.rows ?? []}
          rowKey={(row) => `${row.supplierId}-${row.currency}`}
          isLoading={loadingOverview}
          emptyTitle="No supplier payables or unbilled GRNs"
        />
      )}

      <SupplierBillFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <SupplierPaymentModal
        bill={payTarget}
        onClose={() => setPayTarget(null)}
      />
    </div>
  );
}
