'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileCheck2, GitBranchPlus, Plus, Printer } from 'lucide-react';
import type { LcStatus, LetterOfCreditRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { TabFilter } from '@/components/ui/tab-filter';
import { useListLcsQuery } from '@/store/api/commercial.api';
import { LcAmendmentModal } from './lc-amendment-modal';
import { LcFormModal } from './lc-form-modal';
import { LcStageBadge } from './lc-stage-badge';
import { LcStageModal } from './lc-stage-modal';

type LcTab = 'ALL' | LcStatus;

const LC_TABS = [
  { value: 'ALL' as const, label: 'All' },
  { value: 'OPENED' as const, label: 'Open' },
  { value: 'DOCS_SUBMITTED' as const, label: 'Docs from factory' },
  { value: 'ACCEPTED' as const, label: 'Accepted' },
  { value: 'MATURED' as const, label: 'Purchased' },
  { value: 'REALIZED' as const, label: 'Settled' },
];

export function LcView() {
  const [statusTab, setStatusTab] = useState<LcTab>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [stageTarget, setStageTarget] = useState<LetterOfCreditRecord | null>(null);
  const [amendTarget, setAmendTarget] = useState<LetterOfCreditRecord | null>(null);

  const { data, isFetching } = useListLcsQuery({
    page,
    limit: 15,
    status: statusTab === 'ALL' ? undefined : statusTab,
    search: search.trim() || undefined,
  });

  const columns: readonly DataTableColumn<LetterOfCreditRecord>[] = [
    {
      key: 'lcNumber',
      header: 'L/C Number',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-slate-900">
            {row.lcNumber}
          </p>
          <p className="text-[11px] text-slate-500">{row.issuingBank}</p>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Buyer & PIs',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.companyName}</p>
          <p className="text-[11px] text-slate-500">
            {row.linkedPis.map((p) => p.piNumber).join(', ')}
          </p>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'L/C Value & Utilization',
      className: 'px-5 py-3.5 text-right',
      render: (row) => {
        const pct =
          row.lcValueUsd > 0
            ? Math.min(100, Math.round((row.billedAmountUsd / row.lcValueUsd) * 100))
            : 0;
        return (
          <div className="min-w-[140px] font-mono text-xs">
            <p className="font-bold text-slate-900">
              ${row.lcValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[var(--erp-accent)]"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {pct}% utilized (${row.billedAmountUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })})
            </p>
          </div>
        );
      },
    },
    {
      key: 'dates',
      header: 'Expiry / Maturity',
      render: (row) => {
        const daysToMaturity = row.maturityDate
          ? Math.ceil(
              (new Date(row.maturityDate).getTime() - Date.now()) /
                (1000 * 60 * 60 * 24),
            )
          : null;
        return (
          <div className="text-[11px] text-slate-600">
            <p>
              Exp: {row.expiryDate ? new Date(row.expiryDate).toLocaleDateString() : '—'}
            </p>
            <p className="flex items-center gap-1.5">
              <span>
                Mat: {row.maturityDate ? new Date(row.maturityDate).toLocaleDateString() : `${row.tenorDays}d tenor`}
              </span>
              {daysToMaturity !== null && row.status !== 'REALIZED' && daysToMaturity <= 30 && (
                <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                  {daysToMaturity <= 0 ? 'Due' : `${daysToMaturity}d`}
                </span>
              )}
            </p>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Stage',
      render: (row) => (
        <div className="space-y-1">
          <LcStageBadge status={row.status} />
          {row.amendments.length > 0 && (
            <p className="text-[10px] font-medium text-amber-700">
              {row.amendments.length} amendment(s)
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setStageTarget(row)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Stage
          </button>
          <button
            type="button"
            onClick={() => setAmendTarget(row)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <GitBranchPlus className="h-3.5 w-3.5" />
            Amend
          </button>
          <Link
            href={`/print/lc/${row.id}`}
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
          >
            <Printer className="h-3.5 w-3.5" />
            Pack
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            LC statement
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Back-to-Back LC lifecycle (Open → Docs from factory → Accepted → Purchased → Settled), Multi-PI linking, amendments &amp; negotiation pack.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Open Master L/C
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={LC_TABS}
          value={statusTab}
          onChange={(val) => {
            setStatusTab(val);
            setPage(1);
          }}
        />
        <input
          type="search"
          placeholder="Search L/C #, buyer, bank..."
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
        emptyTitle="No Letters of Credit opened yet"
      />

      <LcFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <LcStageModal lc={stageTarget} onClose={() => setStageTarget(null)} />
      <LcAmendmentModal lc={amendTarget} onClose={() => setAmendTarget(null)} />
    </div>
  );
}
