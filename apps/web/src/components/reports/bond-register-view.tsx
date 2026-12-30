'use client';

import Link from 'next/link';
import { QrCode, ShieldCheck } from 'lucide-react';
import type { BondRegisterRow } from '@expotrims/shared-types';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useGetBondRegisterQuery } from '@/store/api/reports.api';

const COLUMNS: readonly DataTableColumn<BondRegisterRow>[] = [
  {
    key: 'rm',
    header: 'Raw Material & Code',
    render: (row) => (
      <div>
        <p className="text-xs font-bold text-slate-900">{row.rmName}</p>
        <p className="font-mono text-[11px] text-slate-500">{row.rmCode}</p>
      </div>
    ),
  },
  {
    key: 'lot',
    header: 'Shade & Dye Lot',
    render: (row) => (
      <span className="font-mono text-xs text-slate-700">
        {row.color} · {row.dyeLot}
      </span>
    ),
  },
  {
    key: 'received',
    header: 'Bond Received',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-emerald-700">
        +{row.totalReceived} {row.uom}
      </span>
    ),
  },
  {
    key: 'issued',
    header: 'Issued to Prod.',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs text-amber-700">
        -{row.totalIssued} {row.uom}
      </span>
    ),
  },
  {
    key: 'closing',
    header: 'Closing Bond Stock',
    className: 'px-5 py-3.5 text-right',
    render: (row) => (
      <span className="font-mono text-xs font-bold text-slate-900">
        {row.closingBalance} {row.uom}
      </span>
    ),
  },
  {
    key: 'sticker',
    header: 'Lot Sticker',
    className: 'px-5 py-3.5 text-right',
    render: (row) => {
      const qs = new URLSearchParams({
        code: `${row.rmCode}-${row.dyeLot}`,
        title: row.rmName,
        subtitle: `Shade: ${row.color} · Lot: ${row.dyeLot}`,
        qty: `${row.closingBalance} ${row.uom}`,
      }).toString();
      return (
        <Link
          href={`/print/label?${qs}`}
          target="_blank"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          <QrCode className="h-3.5 w-3.5" />
          Sticker
        </Link>
      );
    },
  },
];

export function BondRegisterView() {
  const { data, isLoading } = useGetBondRegisterQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Customs Bond Register (Form-16 Summary)
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Duty-free bonded raw material receipt, production issue, closing balance &amp; thermal dye-lot barcode stickers.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Export B2B L/Cs
            </span>
            <ShieldCheck className="h-4 w-4 text-[#1e7e4e]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            {data?.activeExportLcCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">
            Active Export L/C Cover (USD)
          </span>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            ${(data?.activeExportLcValueUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">
            Bonded RM Shade Lots Tracked
          </span>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900">
            {data?.totalLotsTracked ?? 0}
          </p>
        </div>
      </div>

      <DataTable
        columns={COLUMNS}
        rows={data?.rows ?? []}
        rowKey={(row) => row.rmLotId}
        isLoading={isLoading}
        emptyTitle="No bonded raw material lots recorded yet"
      />
    </div>
  );
}
