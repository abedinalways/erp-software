'use client';

import { useState, type FormEvent } from 'react';
import { TRIM_UOMS, TRIM_UOM_LABELS, type TrimUom, type WastageRecord } from '@expotrims/shared-types';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useAddWastageMutation,
  useGetWastageQuery,
  useSellWastageMutation,
} from '@/store/api/inventory.api';

const UOM_OPTIONS = TRIM_UOMS.map((u) => ({
  value: u,
  label: `${TRIM_UOM_LABELS[u].label} (${TRIM_UOM_LABELS[u].shortLabel})`,
}));

export function WastageView() {
  const { data: rows, isLoading } = useGetWastageQuery();
  const [addWastage, { isLoading: isAdding }] = useAddWastageMutation();
  const [sellWastage, { isLoading: isSelling }] = useSellWastageMutation();

  const [addOpen, setAddOpen] = useState(false);
  const [sellTarget, setSellTarget] = useState<WastageRecord | null>(null);
  const [itemName, setItemName] = useState('');
  const [color, setColor] = useState('');
  const [uom, setUom] = useState<TrimUom>('kg');
  const [qty, setQty] = useState('25');
  const [buyerName, setBuyerName] = useState('');
  const [saleAmountBdt, setSaleAmountBdt] = useState('1500');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    try {
      await addWastage({
        itemName: itemName.trim(),
        color: color.trim() || null,
        uom,
        quantity: Number(qty) || 1,
      }).unwrap();
      setAddOpen(false);
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not add wastage.'));
    }
  }

  async function handleSell(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sellTarget) return;
    setErrorMessage(null);
    try {
      await sellWastage({
        id: sellTarget.id,
        body: {
          buyerName: buyerName.trim(),
          quantitySold: Number(qty) || 0,
          saleAmountBdt: Number(saleAmountBdt) || 0,
        },
      }).unwrap();
      setSellTarget(null);
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not record scrap sale.'));
    }
  }

  const columns: readonly DataTableColumn<WastageRecord>[] = [
    {
      key: 'item',
      header: 'Wastage / Scrap',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.itemName}</p>
          <p className="text-xs text-slate-500">{row.color ?? 'Mixed'}</p>
        </div>
      ),
    },
    {
      key: 'available',
      header: 'Available',
      render: (row) => (
        <span className="font-semibold text-slate-900">
          {row.quantityAvailable} {row.uom}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.quantityAvailable > 0 ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setSellTarget(row);
              setQty(String(row.quantityAvailable));
              setBuyerName('');
              setErrorMessage(null);
            }}
            className="px-2.5 py-1 text-xs"
          >
            Sell Scrap
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Sold out</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Wastage &amp; Scrap Sales
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track production wastage stock and record jhut/scrap sales in BDT.
          </p>
        </div>
        <Button type="button" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Wastage
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={rows ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        emptyTitle="No wastage entries recorded"
        emptyDescription="Record yarn or trim wastage to track scrap inventory and sales."
      />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} size="md" title="Add Wastage Stock">
        <form onSubmit={handleAdd} className="space-y-4">
          {errorMessage && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}
          <InputField label="Item Name" value={itemName} onChange={(e) => setItemName(e.target.value)} required />
          <div className="grid gap-4 sm:grid-cols-3">
            <InputField label="Color" value={color} onChange={(e) => setColor(e.target.value)} />
            <SelectField label="UOM" options={UOM_OPTIONS} value={uom} onChange={(e) => setUom(e.target.value as TrimUom)} />
            <InputField label="Quantity" type="number" min="0.01" step="0.01" value={qty} onChange={(e) => setQty(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isAdding}>Save Wastage</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(sellTarget)}
        onClose={() => setSellTarget(null)}
        size="md"
        title={`Sell ${sellTarget?.itemName ?? 'Wastage'}`}
      >
        <form onSubmit={handleSell} className="space-y-4">
          {errorMessage && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}
          <InputField label="Scrap Buyer Name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Quantity Sold" type="number" min="0.01" step="0.01" value={qty} onChange={(e) => setQty(e.target.value)} required />
            <InputField label="Sale Amount (BDT)" type="number" min="0" step="1" value={saleAmountBdt} onChange={(e) => setSaleAmountBdt(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button type="button" variant="secondary" onClick={() => setSellTarget(null)}>Cancel</Button>
            <Button type="submit" isLoading={isSelling}>Confirm Sale</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
