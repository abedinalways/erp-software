'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PiStatementRow, PiStatementStage } from '@expotrims/shared-types';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { useGetPiStatementQuery } from '@/store/api/workflow.api';

type StatementTab = 'ALL' | 'NOT_PAID' | PiStatementStage;

const TABS = [
  { value: 'NOT_PAID' as const, label: 'Not paid' },
  { value: 'ALL' as const, label: 'All' },
  { value: 'PI_MADE' as const, label: 'PI made' },
  { value: 'LC_RECEIVED' as const, label: 'LC received' },
  { value: 'DELIVERED' as const, label: 'Delivered' },
  { value: 'BILLED' as const, label: 'Billed' },
  { value: 'PAID' as const, label: 'Paid' },
];

const STAGE_LABEL: Record<PiStatementStage, string> = {
  PI_MADE: 'PI made',
  LC_RECEIVED: 'LC received',
  DELIVERED: 'Delivered',
  BILLED: 'Billed',
  PAID: 'Paid',
};

const COLUMNS: readonly DataTableColumn<PiStatementRow>[] = [
  {
    key: 'pi',
    header: 'PI',
    render: (row) => (
      <div>
        <Link
          href={`/print/pi/${row.piId}`}
          target="_blank"
          className="font-mono text-xs font-bold text-[var(--erp-accent)] hover:underline"
        >
          {row.piNumber}
        </Link>
        <p className="text-[11px] text-slate-500">{row.factoryName}</p>
      </div>
    ),
  },
  {
    key: 'orders',
    header: 'Order(s)',
    render: (row) => (
      <span className="font-mono text-xs text-slate-700">
        {row.orderNumbers.join(', ') || '—'}
      </span>
    ),
  },
  {
    key: 'value',
    header: 'Value',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-bold text-slate-900">
        ${row.piValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    key: 'stage',
    header: 'Stage',
    render: (row) => (
      <StatusBadge
        label={STAGE_LABEL[row.stage]}
        tone={row.stage === 'PAID' ? 'success' : 'warning'}
      />
    ),
  },
  {
    key: 'lc',
    header: 'LC',
    render: (row) => (
      <span className="font-mono text-xs text-slate-700">
        {row.lcNumbers.join(', ') || '—'}
      </span>
    ),
  },
  {
    key: 'bills',
    header: 'Bills',
    render: (row) => (
      <span className="font-mono text-xs text-slate-700">
        {row.billNumbers.join(', ') || '—'}
      </span>
    ),
  },
];

export function PiStatementView() {
  const [tab, setTab] = useState<StatementTab>('NOT_PAID');
  const { data: rows = [], isLoading } = useGetPiStatementQuery();

  const filtered = rows.filter((row) => {
    if (tab === 'ALL') return true;
    if (tab === 'NOT_PAID') return row.stage !== 'PAID';
    return row.stage === tab;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          PI statement
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Track every Proforma Invoice across PI made → LC received → Delivered → Billed → Paid.
        </p>
      </div>

      <TabFilter options={TABS} value={tab} onChange={setTab} />

      <DataTable
        columns={COLUMNS}
        rows={filtered}
        rowKey={(row) => row.piId}
        isLoading={isLoading}
        emptyTitle="No Proforma Invoices match this stage"
      />
    </div>
  );
}
