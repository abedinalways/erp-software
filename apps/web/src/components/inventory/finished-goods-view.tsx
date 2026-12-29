'use client';

import { useState, type FormEvent } from 'react';
import {
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type FinishedStockRecord,
  type TrimUom,
} from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useAdjustFinishedStockMutation,
  useGetFinishedStockQuery,
} from '@/store/api/inventory.api';

const FG_COLUMNS: readonly DataTableColumn<FinishedStockRecord>[] = [
  {
    key: 'item',
    header: 'Finished Trim Item',
    render: (row) => (
      <div>
        <p className="font-semibold text-slate-900">{row.itemName}</p>
        <p className="text-xs text-slate-500">
          {[row.color, row.measurement].filter(Boolean).join(' · ') || 'Standard'}
        </p>
      </div>
    ),
  },
  {
    key: 'qty',
    header: 'In Stock',
    render: (row) => (
      <span className="font-semibold text-slate-900">
        {row.quantityOnHand} {TRIM_UOM_LABELS[row.uom]?.shortLabel ?? row.uom}
      </span>
    ),
  },
  {
    key: 'updated',
    header: 'Last Updated',
    render: (row) => (
      <span className="text-xs text-slate-500">
        {new Date(row.updatedAt).toLocaleString()}
      </span>
    ),
  },
];

const UOM_OPTIONS = TRIM_UOMS.map((u) => ({
  value: u,
  label: `${TRIM_UOM_LABELS[u].label} (${TRIM_UOM_LABELS[u].shortLabel})`,
}));

export function FinishedGoodsView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading } = useGetFinishedStockQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
  });
  const [adjustStock, { isLoading: isSaving }] = useAdjustFinishedStockMutation();

  const [itemName, setItemName] = useState('');
  const [color, setColor] = useState('');
  const [measurement, setMeasurement] = useState('');
  const [uom, setUom] = useState<TrimUom>('yard');
  const [direction, setDirection] = useState<'IN' | 'OUT'>('IN');
  const [quantity, setQuantity] = useState('100');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    try {
      await adjustStock({
        itemName: itemName.trim(),
        color: color.trim() || null,
        measurement: measurement.trim() || null,
        uom,
        direction,
        quantity: Number(quantity) || 0,
      }).unwrap();
      setModalOpen(false);
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not adjust finished stock.'));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Finished Goods Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ready-to-deliver trims stock with opening balance and adjustment controls.
          </p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add / Adjust Stock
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
          placeholder="Search finished trim..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
        />
      </div>

      <DataTable
        columns={FG_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No finished goods in stock yet"
        emptyDescription="Add opening stock or receive a Finished Trim purchase order."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="md"
        title="Adjust Finished Goods Stock"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}
          <InputField label="Item Name" value={itemName} onChange={(e) => setItemName(e.target.value)} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Color" value={color} onChange={(e) => setColor(e.target.value)} />
            <InputField label="Measurement" value={measurement} onChange={(e) => setMeasurement(e.target.value)} />
            <SelectField label="Unit (UOM)" options={UOM_OPTIONS} value={uom} onChange={(e) => setUom(e.target.value as TrimUom)} />
            <SelectField
              label="Movement"
              options={[
                { value: 'IN', label: 'Stock IN (Add)' },
                { value: 'OUT', label: 'Stock OUT (Deduct)' },
              ]}
              value={direction}
              onChange={(e) => setDirection(e.target.value as 'IN' | 'OUT')}
            />
          </div>
          <InputField label="Quantity" type="number" min="0.01" step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>Save Adjustment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
