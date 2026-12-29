'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { ProductionOrderRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetRmStockLotsQuery } from '@/store/api/inventory.api';
import { useConsumeProductionRmMutation } from '@/store/api/production.api';

interface ConsumeRmModalProps {
  job: ProductionOrderRecord | null;
  onClose: () => void;
}

export function ConsumeRmModal({ job, onClose }: ConsumeRmModalProps) {
  const { data: rmLots } = useGetRmStockLotsQuery({ page: 1, limit: 100 });
  const [consumeRm, { isLoading }] = useConsumeProductionRmMutation();
  const [rmLotId, setRmLotId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const availableLots = (rmLots?.items ?? []).filter((lot) => lot.quantityOnHand > 0);

  useEffect(() => {
    setErrorMessage(null);
    setQuantity('');
    setNote('');
    setRmLotId(availableLots[0]?.id ?? '');
  }, [job]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!job) return;
    setErrorMessage(null);

    const targetLotId = rmLotId || availableLots[0]?.id || '';
    if (!targetLotId) {
      setErrorMessage('No raw material lots with available balance found.');
      return;
    }

    try {
      await consumeRm({
        id: job.id,
        body: {
          rmLotId: targetLotId,
          quantity: Number(quantity) || 0,
          note: note.trim() || null,
        },
      }).unwrap();
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not issue raw material.'));
    }
  }

  return (
    <Modal
      open={Boolean(job)}
      onClose={onClose}
      size="md"
      title={`Issue Raw Material — ${job?.jobNumber ?? ''}`}
      description="Deduct yarn or material from a specific Color/Dye Lot for accurate job costing."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <SelectField
          label="Raw Material Lot (Color / Dye Lot)"
          options={
            availableLots.length > 0
              ? availableLots.map((lot) => ({
                  value: lot.id,
                  label: `${lot.rmName} · ${lot.color} (${lot.dyeLot}) — ${lot.quantityOnHand} ${lot.uom}`,
                }))
              : [{ value: '', label: 'No stock lots available — receive GRN first' }]
          }
          value={rmLotId}
          onChange={(e) => setRmLotId(e.target.value)}
        />

        <InputField
          label="Quantity to Issue"
          type="number"
          min="0.0001"
          step="0.01"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />

        <InputField
          label="Note"
          placeholder="Optional machine or shift note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Issue Material</Button>
        </div>
      </form>
    </Modal>
  );
}
