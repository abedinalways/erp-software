'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import {
  useGetItemCatalogueQuery,
  useGetRmCatalogueQuery,
} from '@/store/api/catalogues.api';
import { useUpsertBomRecipeMutation } from '@/store/api/manufacturing.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function BomRecipeModal({ open, onClose }: Props) {
  const [upsertBom, { isLoading }] = useUpsertBomRecipeMutation();
  const { data: items } = useGetItemCatalogueQuery({ page: 1, limit: 100 });
  const { data: rms } = useGetRmCatalogueQuery({ page: 1, limit: 100 });

  const [itemCatalogueId, setItemCatalogueId] = useState('');
  const [rmCatalogueId, setRmCatalogueId] = useState('');
  const [qtyPer1000Units, setQtyPer1000Units] = useState('');
  const [wastagePercent, setWastagePercent] = useState('3');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const qty = Number(qtyPer1000Units);
    if (!itemCatalogueId || !rmCatalogueId || qty <= 0) {
      setError('Select a finished trim, raw material, and consumption qty.');
      return;
    }
    try {
      await upsertBom({
        itemCatalogueId,
        rmCatalogueId,
        qtyPer1000Units: qty,
        wastagePercent: Number(wastagePercent) || 0,
        notes: notes.trim() || undefined,
      }).unwrap();
      setQtyPer1000Units('');
      setNotes('');
      onClose();
    } catch {
      setError('Unable to save BOM recipe.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add / Update BOM Recipe">
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          label="Finished Trim Item"
          value={itemCatalogueId}
          onChange={(e) => setItemCatalogueId(e.target.value)}
          options={[
            { value: '', label: 'Select catalogue item' },
            ...(items?.items ?? []).map((i) => ({
              value: i.id,
              label: `${i.name} (${i.defaultUom})`,
            })),
          ]}
        />

        <SelectField
          label="Raw Material Input"
          value={rmCatalogueId}
          onChange={(e) => setRmCatalogueId(e.target.value)}
          options={[
            { value: '', label: 'Select raw material' },
            ...(rms?.items ?? []).map((r) => ({
              value: r.id,
              label: `${r.name} (${r.defaultUom})`,
            })),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="RM Qty per 1,000 Trim Units"
            type="number"
            step="0.0001"
            required
            placeholder="e.g. 12.5"
            value={qtyPer1000Units}
            onChange={(e) => setQtyPer1000Units(e.target.value)}
          />
          <InputField
            label="Wastage Allowance (%)"
            type="number"
            step="0.1"
            value={wastagePercent}
            onChange={(e) => setWastagePercent(e.target.value)}
          />
        </div>

        <InputField
          label="Spec / Process Note"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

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
            {isLoading ? 'Saving...' : 'Save Recipe'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
