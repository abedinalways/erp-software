'use client';

import { useState } from 'react';
import { ArrowLeftRight, Building, Plus, Smartphone, Wallet } from 'lucide-react';
import type { AccountCategory, AccountTransferRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import {
  useListAccountTransfersQuery,
  useListBankAccountsQuery,
} from '@/store/api/commercial.api';
import { AccountFormModal } from './account-form-modal';
import { ContraTransferModal } from './contra-transfer-modal';

type CategoryTab = 'ALL' | AccountCategory;

const CATEGORY_TABS = [
  { value: 'ALL' as const, label: 'All Accounts' },
  { value: 'BANK' as const, label: 'Banks' },
  { value: 'OVERDRAFT' as const, label: 'Overdraft' },
  { value: 'MFS' as const, label: 'MFS (bKash/Nagad)' },
  { value: 'CASH' as const, label: 'Cash' },
];

const TRANSFER_COLUMNS: readonly DataTableColumn<AccountTransferRecord>[] = [
  {
    key: 'number',
    header: 'Transfer #',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-900">
        {row.transferNumber}
      </span>
    ),
  },
  {
    key: 'route',
    header: 'From → To',
    render: (row) => (
      <span className="text-xs font-medium text-slate-700">
        {row.fromAccountName} → {row.toAccountName}
      </span>
    ),
  },
  {
    key: 'amount',
    header: 'Amount',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-900">
        {row.currency}{' '}
        {row.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'ref',
    header: 'Reference',
    render: (row) => (
      <span className="text-xs text-slate-500">
        {row.reference ?? row.note ?? '—'}
      </span>
    ),
  },
  {
    key: 'date',
    header: 'Date',
    render: (row) => (
      <span className="text-xs text-slate-500">
        {new Date(row.transferDate).toLocaleDateString()}
      </span>
    ),
  },
];

export function BankingView() {
  const [categoryTab, setCategoryTab] = useState<CategoryTab>('ALL');
  const [page, setPage] = useState(1);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);

  const { data: accounts = [] } = useListBankAccountsQuery();
  const { data: transfers, isFetching } = useListAccountTransfersQuery({
    page,
    limit: 10,
  });

  const filtered =
    categoryTab === 'ALL'
      ? accounts
      : accounts.filter((a) => a.category === categoryTab);

  const sumBy = (cat: AccountCategory[], currency: 'USD' | 'BDT') =>
    accounts
      .filter((a) => cat.includes(a.category) && a.currency === currency)
      .reduce((sum, a) => sum + a.currentBalance, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Bank, MFS &amp; Cash Accounts
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Strict separation between L/C-eligible Bank/Overdraft accounts, MFS wallets, and Cash vaults.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setTransferModalOpen(true)}
          >
            <ArrowLeftRight className="h-4 w-4" />
            Contra Transfer
          </Button>
          <Button onClick={() => setAccountModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Account
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Bank &amp; Overdraft (USD)
            </span>
            <Building className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ${sumBy(['BANK', 'OVERDRAFT'], 'USD').toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Bank &amp; MFS (BDT)
            </span>
            <Smartphone className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ৳{sumBy(['BANK', 'OVERDRAFT', 'MFS'], 'BDT').toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Cash in Hand (BDT)
            </span>
            <Wallet className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ৳{sumBy(['CASH'], 'BDT').toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <TabFilter
        options={CATEGORY_TABS}
        value={categoryTab}
        onChange={setCategoryTab}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((acc) => (
          <div
            key={acc.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">{acc.name}</p>
                <p className="text-xs text-slate-500">
                  {acc.bankName ?? acc.category}
                  {acc.branchName ? ` · ${acc.branchName}` : ''}
                </p>
              </div>
              <StatusBadge
                label={acc.isLcEligible ? 'L/C Eligible' : acc.category}
                tone={acc.isLcEligible ? 'success' : 'neutral'}
              />
            </div>
            <p className="mt-4 font-mono text-xl font-bold text-slate-900">
              {acc.currency}{' '}
              {acc.currentBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </p>
            <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
              {acc.accountNumber && <p>A/C: {acc.accountNumber}</p>}
              {acc.swiftCode && <p>SWIFT: {acc.swiftCode}</p>}
              {acc.routingNumber && <p>Routing: {acc.routingNumber}</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Recent Contra Fund Transfers
        </h2>
        <DataTable
          columns={TRANSFER_COLUMNS}
          rows={transfers?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={isFetching}
          meta={transfers?.meta}
          onPageChange={setPage}
          emptyTitle="No contra transfers recorded yet"
        />
      </div>

      <AccountFormModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
      />
      <ContraTransferModal
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        accounts={accounts}
      />
    </div>
  );
}
