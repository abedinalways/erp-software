'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ExpenseRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  useDeleteExpenseMutation,
  useGetExpenseAnalyticsQuery,
  useListExpensesQuery,
} from '@/store/api/accounts.api';
import { ExpenseFormModal } from './expense-form-modal';

function defaultMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function ExpensesView() {
  const [month, setMonth] = useState(defaultMonthKey);
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const { data: analytics } = useGetExpenseAnalyticsQuery(month);
  const { data: expenses, isFetching } = useListExpensesQuery({
    page,
    limit: 15,
    month,
  });
  const [deleteExpense] = useDeleteExpenseMutation();

  const columns: readonly DataTableColumn<ExpenseRecord>[] = [
    {
      key: 'number',
      header: 'Voucher #',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-900">
          {row.expenseNumber}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Title & Account',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.title}</p>
          <p className="text-[11px] text-slate-500">
            {row.bankAccountName ? `Paid via ${row.bankAccountName}` : 'Unlinked'}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <StatusBadge label={row.category.replace('_', ' ')} tone="neutral" />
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
      key: 'date',
      header: 'Date',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {new Date(row.expenseDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <button
          type="button"
          onClick={() => void deleteExpense(row.id)}
          aria-label="Delete expense"
          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Monthly Expenses &amp; Category Analytics
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track factory and head-office overheads with automatic bank/cash debit and monthly breakdown.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          />
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Log Expense
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">
            Total Spend ({month})
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ৳{(analytics?.totalBdt ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          {(analytics?.totalUsd ?? 0) > 0 && (
            <p className="mt-1 font-mono text-xs text-slate-500">
              + ${(analytics?.totalUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
            </p>
          )}
          <p className="mt-2 text-[11px] text-slate-400">
            {analytics?.entryCount ?? 0} voucher(s) recorded
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            Category Breakdown
          </p>
          {(analytics?.breakdown ?? []).length === 0 ? (
            <p className="text-xs text-slate-400">
              No expenses recorded for {month}.
            </p>
          ) : (
            <div className="space-y-2.5">
              {(analytics?.breakdown ?? []).map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {item.category.replace('_', ' ')} ({item.count})
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      {item.totalAmount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}{' '}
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
