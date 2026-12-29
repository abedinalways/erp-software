'use client';

import { useState, type FormEvent } from 'react';
import type { Currency, ProcessingItemRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useGetSuppliersQuery } from '@/store/api/suppliers.api';
import { useRouteToPurchaseMutation } from '@/store/api/workflow.api';

interface Props {
  item: ProcessingItemRecord | null;
  onClose: () => void;
}

export function RoutePurchaseModal({ item, onClose }: Props) {
  const [routeToPurchase, { isLoading }] = useRouteToPurchaseMutation();
  const { data: suppliers } = useGetSuppliersQuery({ page: 1, limit: 100 });
  const [supplierId, setSupplierId] = useState('');
  const [currency, setCurrency] = useState<Currency>('BDT');
  const [unitPrice, setUnitPrice] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!item) return null;
  const remaining = Math.max(0, item.orderedQty - item.readyQty);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!item) return;
    setError(null);
    const rate = Number(unitPrice);
    if (!supplierId || rate <= 0) {
      setError('Select a supplier and enter a valid unit price.');
      return;
    }
    try {
      await routeToPurchase({
        itemId: item.id,
        body: {
          supplierId,
          currency,
          unitPrice: rate,
          expectedDate: expectedDate || undefined,
        },
      }).unwrap();
      setUnitPrice('');
      setExpectedDate('');
      onClose();
    } catch {
      setError('Unable to create purchase request for this order item.');
    }
  }

  return (
    <Modal open onClose={onClose} title="Send to Purchase">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
          Creates a Purchase Request for{' '}
          <span className="font-mono font-bold text-slate-900">
            {remaining.toLocaleString()} {item.uom}
          </span>{' '}
          of <span className="font-semibold">{item.itemName}</span> ({item.orderNumber})
        </div>

        <SelectField
          label="Supplier"
          value={supplierId}
          onChange={(e) => setSupplierId(e.target.value)}
          options={[
            { value: '', label: 'Select supplier' },
            ...(suppliers?.items ?? []).map((s) => ({
              value: s.id,
              label: s.name,
            })),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <SelectField
            label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            options={[
              { value: 'BDT', label: 'BDT (৳)' },
              { value: 'USD', label: 'USD ($)' },
            ]}
          />
          <InputField
            label={`Rate / ${item.uom}`}
            type="number"
            step="0.0001"
            required
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
          />
          <InputField
            label="Expected Date"
            type="date"
            value={expectedDate}
            onChange={(e) => setExpectedDate(e.target.value)}
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating PO...' : 'Move to Purchase'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
