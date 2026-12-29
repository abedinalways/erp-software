'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  CURRENCIES,
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type Currency,
  type PurchaseKind,
  type TrimUom,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetRmCatalogueQuery } from '@/store/api/catalogues.api';
import { useCreatePurchaseMutation } from '@/store/api/purchases.api';
import { useGetSuppliersQuery } from '@/store/api/suppliers.api';

interface PurchaseFormModalProps {
  open: boolean;
  onClose: () => void;
}

const KIND_OPTIONS = [
  { value: 'RAW_MATERIAL', label: 'Raw Material Purchase' },
  { value: 'FINISHED_ITEM', label: 'Finished Trim Purchase' },
];

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));
const UOM_OPTIONS = TRIM_UOMS.map((u) => ({
  value: u,
  label: `${TRIM_UOM_LABELS[u].label} (${TRIM_UOM_LABELS[u].shortLabel})`,
}));

export function PurchaseFormModal({ open, onClose }: PurchaseFormModalProps) {
  const { data: suppliers } = useGetSuppliersQuery({ page: 1, limit: 100 });
  const { data: rmList } = useGetRmCatalogueQuery({ page: 1, limit: 100 });
  const [createPurchase, { isLoading }] = useCreatePurchaseMutation();

  const [kind, setKind] = useState<PurchaseKind>('RAW_MATERIAL');
  const [supplierId, setSupplierId] = useState('');
  const [currency, setCurrency] = useState<Currency>('BDT');
  const [rmCatalogueId, setRmCatalogueId] = useState('');
  const [itemName, setItemName] = useState('');
  const [color, setColor] = useState('White');
  const [dyeLot, setDyeLot] = useState('LOT-01');
  const [uom, setUom] = useState<TrimUom>('kg');
  const [quantityOrdered, setQuantityOrdered] = useState('100');
  const [unitPrice, setUnitPrice] = useState('210');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open && !supplierId && suppliers?.items[0]?.id) {
      setSupplierId(suppliers.items[0].id);
    }
  }, [open, supplierId, suppliers]);

  function handleRmPick(id: string) {
    setRmCatalogueId(id);
    const match = rmList?.items.find((r) => r.id === id);
    if (match) {
      setItemName(match.name);
      setUom(match.defaultUom);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      await createPurchase({
        kind,
        supplierId,
        currency,
        items: [
          {
            rmCatalogueId: kind === 'RAW_MATERIAL' ? rmCatalogueId || null : null,
            itemName: itemName.trim(),
            color: color.trim() || null,
            dyeLot: dyeLot.trim().toUpperCase() || null,
            uom,
            quantityOrdered: Number(quantityOrdered) || 1,
            unitPrice: Number(unitPrice) || 0,
          },
        ],
      }).unwrap();
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not create purchase order.'));
    }
  }

  const supplierOptions =
    suppliers?.items.length
      ? suppliers.items.map((s) => ({ value: s.id, label: s.name }))
      : [{ value: '', label: 'Add a supplier first' }];

  const rmOptions = [
    { value: '', label: 'Select Raw Material (optional)' },
    ...(rmList?.items ?? []).map((r) => ({
      value: r.id,
      label: `${r.code} — ${r.name}`,
    })),
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="New Purchase Order"
      description="Explicit currency (BDT / USD) and shade/lot tracking for accurate supplier bills."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField label="Purchase Type" options={KIND_OPTIONS} value={kind} onChange={(e) => setKind(e.target.value as PurchaseKind)} />
          <SelectField label="Supplier" options={supplierOptions} value={supplierId} onChange={(e) => setSupplierId(e.target.value)} />
          <SelectField label="Currency" options={CURRENCY_OPTIONS} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {kind === 'RAW_MATERIAL' && (
            <SelectField label="Master Raw Material" options={rmOptions} value={rmCatalogueId} onChange={(e) => handleRmPick(e.target.value)} />
          )}
          <InputField label="Item Name" value={itemName} onChange={(e) => setItemName(e.target.value)} required />
          <InputField label="Color / Shade" value={color} onChange={(e) => setColor(e.target.value)} />
          <InputField label="Dye Lot / Batch" value={dyeLot} onChange={(e) => setDyeLot(e.target.value)} />
          <SelectField label="Unit (UOM)" options={UOM_OPTIONS} value={uom} onChange={(e) => setUom(e.target.value as TrimUom)} />
          <InputField label="Quantity" type="number" min="0.01" step="0.01" value={quantityOrdered} onChange={(e) => setQuantityOrdered(e.target.value)} required />
          <InputField label={`Unit Price (${currency})`} type="number" min="0" step="0.0001" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} required />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Create PO</Button>
        </div>
      </form>
    </Modal>
  );
}
