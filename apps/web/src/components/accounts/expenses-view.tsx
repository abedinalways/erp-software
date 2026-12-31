'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Car,
  ChevronLeft,
  ChevronRight,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import type { ExpenseCategory, ExpenseRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  useDeleteExpenseMutation,
  useGetExpenseAnalyticsQuery,
  useListExpensesQuery,
} from '@/store/api/accounts.api';
import {
  EXPENSE_CATEGORY_LABEL,
  EXPENSE_CATEGORY_OPTIONS,
} from './expense-categories';
import { ExpenseFormModal } from './expense-form-modal';

function defaultMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const next = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function ExpensesView() {
  const [month, setMonth] = useState(defaultMonthKey);
  const [category, setCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const { data: analytics } = useGetExpenseAnalyticsQuery(month);
  const { data: expenses, isFetching } = useListExpensesQuery({
    page,
    limit: 15,
    month,
    category: category === 'ALL' ? undefined : (category as ExpenseCategory),
    search: search.trim() || undefined,
  });
  const [deleteExpense] = useDeleteExpenseMutation();

  const biggestCategory = analytics?.breakdown[0];

  const columns: readonly DataTableColumn<ExpenseRecord>[] = [
    {
      key: 'number',
      header: 'Voucher #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-slate-900">
            {row.expenseNumber}
          </p>
          <p className="text-[11px] text-slate-400">
            {new Date(row.expenseDate).toLocaleDateString()}
          </p>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'What For & Details',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.title}</p>
          <p className="text-[11px] text-slate-500">
            {[
              row.boughtFrom ? `From: ${row.boughtFrom}` : null,
              row.submittedBy ? `By: ${row.submittedBy}` : null,
              row.lineItems.length > 0 ? `${row.lineItems.length} line item(s)` : null,
            ]
              .filter(Boolean)
              .join(' · ') || row.reference || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <StatusBadge
          label={EXPENSE_CATEGORY_LABEL[row.category] ?? row.category}
          tone={row.category === 'CONVEYANCE' ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'account',
      header: 'Paid From',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.bankAccountName ?? row.advanceFrom ?? 'Unlinked'}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-slate-900">
          {row.currency}{' '}
          {row.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <Link
            href={`/print/expense/${row.id}`}
            target="_blank"
            title="Print Voucher"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Link>
          <button
            type="button"
            onClick={() => void deleteExpense(row.id)}
            aria-label="Delete expense"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Expenses &amp; Conveyance Claims
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track monthly office/factory overheads, itemized staff conveyance claims, and printable vouchers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/expenses/conveyance"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#1e7e4e] hover:bg-emerald-100"
          >
            <Car className="h-4 w-4" />
            Conveyance Claim
          </Link>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">
            Spent in {month}
          </p>
          <p className="font-mono text-2xl font-bold text-slate-900">
            ৳{(analytics?.totalBdt ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          {(analytics?.totalUsd ?? 0) > 0 && (
            <p className="font-mono text-xs text-slate-500">
              + ${(analytics?.totalUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
            </p>
          )}
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
            <span>{analytics?.entryCount ?? 0} voucher(s)</span>
            {biggestCategory && (
              <span className="font-semibold text-[var(--erp-accent)]">
                Top: {EXPENSE_CATEGORY_LABEL[biggestCategory.category]} ({biggestCategory.percentage}%)
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            Category Breakdown ({month})
          </p>
          {(analytics?.breakdown ?? []).length === 0 ? (
            <p className="text-xs text-slate-400">
              No expenses recorded for {month}.
            </p>
          ) : (
            <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {(analytics?.breakdown ?? []).slice(0, 6).map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="truncate font-semibold text-slate-700">
                      {EXPENSE_CATEGORY_LABEL[item.category]} ({item.count})
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      ৳{item.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 0 })}{' '}
                      ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[var(--erp-accent)]"
                      style={{ width: `${Math.min(100, item.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setMonth((m) => shiftMonth(m, -1));
                setPage(1);
              }}
              aria-label="Previous month"
              className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="month"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setPage(1);
              }}
              className="px-2 py-1 text-xs font-bold text-slate-800 outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setMonth((m) => shiftMonth(m, 1));
                setPage(1);
              }}
              aria-label="Next month"
              className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[var(--erp-accent)]"
          >
            <option value="ALL">All Categories</option>
            {EXPENSE_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <input
          type="search"
          placeholder="Search voucher #, description, ref..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[var(--erp-accent)]"
        />
      </div>

      <DataTable
        columns={columns}
        rows={expenses?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isFetching}
        meta={expenses?.meta}
        onPageChange={setPage}
        emptyTitle={`No expenses logged for ${month}`}
      />

      <ExpenseFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
