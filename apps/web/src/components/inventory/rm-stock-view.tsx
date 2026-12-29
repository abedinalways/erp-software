'use client';

import { useState, type FormEvent } from 'react';
import type { RmStockLotRecord } from '@expotrims/shared-types';
import { ArrowDownUp, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { StatusBadge } from '@/components/ui/status-badge';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetRmCatalogueQuery } from '@/store/api/catalogues.api';
import {
  useAdjustRmStockMutation,
  useGetRmStockLotsQuery,
} from '@/store/api/inventory.api';

const RM_COLUMNS: readonly DataTableColumn<RmStockLotRecord>[] = [
  {
    key: 'material',
    header: 'Raw Material',
    render: (row) => (
      <div>
        <p className="font-semibold text-slate-900">{row.rmName}</p>
        <p className="text-xs text-slate-500">
          {row.rmCode} {row.countSpec ? `· ${row.countSpec}` : ''}
        </p>
      </div>
    ),
  },
  {
    key: 'variant',
    header: 'Color / Dye Lot',
    render: (row) => (
      <div>
        <p className="text-sm font-medium text-slate-800">{row.color}</p>
        <p className="font-mono text-xs text-slate-500">Lot: {row.dyeLot}</p>
      </div>
    ),
  },
  {
    key: 'qty',
    header: 'On Hand',
    render: (row) => (
      <span className="font-semibold text-slate-900">
        {row.quantityOnHand} {row.uom}
      </span>
    ),
  },
  {
    key: 'level',
    header: 'Level',
    render: (row) => (
      <StatusBadge
        label={row.isLowStock ? `Low (< ${row.reorderLevel})` : 'Healthy'}
        tone={row.isLowStock ? 'danger' : 'success'}
      />
    ),
  },
];

export function RmStockView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading } = useGetRmStockLotsQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
  });
  const { data: catalogue } = useGetRmCatalogueQuery({ page: 1, limit: 100 });
  const [adjustRm, { isLoading: isSaving }] = useAdjustRmStockMutation();

  const [rmCatalogueId, setRmCatalogueId] = useState('');
  const [color, setColor] = useState('White');
  const [dyeLot, setDyeLot] = useState('LOT-01');
  const [direction, setDirection] = useState<'IN' | 'OUT'>('IN');
  const [quantity, setQuantity] = useState('50');
  const [reason, setReason] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    const targetId = rmCatalogueId || catalogue?.items[0]?.id || '';
    if (!targetId) {
      setErrorMessage('Add a Raw Material in RM Catalogue first.');
      return;
    }

    try {
      await adjustRm({
        rmCatalogueId: targetId,
        color: color.trim(),
        dyeLot: dyeLot.trim().toUpperCase(),
        direction,
        quantity: Number(quantity) || 0,
        reason: reason.trim() || null,
      }).unwrap();
      setModalOpen(false);
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Stock adjustment failed.'));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Raw Material Stock (Shade &amp; Lot)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Separate balances by Color/Shade and Dye Lot with reorder alerts.
          </p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)}>
          <ArrowDownUp className="h-4 w-4" />
          Stock In / Out
        </Button>
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search yarn, color, or dye lot..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
        />
      </div>

      <DataTable
        columns={RM_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No raw material stock lots yet"
        emptyDescription="Receive a Purchase Order (GRN) or record opening stock by color and dye lot."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="md"
        title="Raw Material Stock Movement"
        description="Record opening stock, manual receipt, or production issue by shade and dye lot."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}

          <SelectField
            label="Raw Material"
            options={
              catalogue?.items.length
                ? catalogue.items.map((r) => ({ value: r.id, label: `${r.code} — ${r.name}` }))
                : [{ value: '', label: 'Add RM in RM Catalogue first' }]
            }
            value={rmCatalogueId || catalogue?.items[0]?.id || ''}
            onChange={(e) => setRmCatalogueId(e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Color / Shade" value={color} onChange={(e) => setColor(e.target.value)} required />
            <InputField label="Dye Lot" value={dyeLot} onChange={(e) => setDyeLot(e.target.value)} required />
            <SelectField
              label="Movement"
              options={[
                { value: 'IN', label: 'Stock IN (Add)' },
                { value: 'OUT', label: 'Stock OUT (Issue)' },
              ]}
              value={direction}
              onChange={(e) => setDirection(e.target.value as 'IN' | 'OUT')}
            />
            <InputField label="Quantity" type="number" min="0.01" step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          </div>
          <InputField label="Reason / Job Ref" value={reason} onChange={(e) => setReason(e.target.value)} />

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>Record Movement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
