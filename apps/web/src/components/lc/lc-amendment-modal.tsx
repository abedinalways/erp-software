'use client';

import { useState, type FormEvent } from 'react';
import type { LetterOfCreditRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { useAddLcAmendmentMutation } from '@/store/api/commercial.api';

interface Props {
  lc: LetterOfCreditRecord | null;
  onClose: () => void;
}

export function LcAmendmentModal({ lc, onClose }: Props) {
  const [addAmendment, { isLoading }] = useAddLcAmendmentMutation();
  const [newLcValueUsd, setNewLcValueUsd] = useState('');
  const [newShipmentDate, setNewShipmentDate] = useState('');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!lc) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!lc) return;
    setError(null);
    try {
      await addAmendment({
        id: lc.id,
        body: {
          newLcValueUsd: newLcValueUsd ? Number(newLcValueUsd) : undefined,
          newShipmentDate: newShipmentDate || undefined,
          newExpiryDate: newExpiryDate || undefined,
          summary: summary.trim(),
        },
      }).unwrap();
      setNewLcValueUsd('');
      setNewShipmentDate('');
      setNewExpiryDate('');
      setSummary('');
      onClose();
    } catch {
      setError('Unable to record L/C amendment.');
    }
  }

  return (
    <Modal open onClose={onClose} title={`Log Amendment — ${lc.lcNumber}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Revised L/C Value (USD, optional)"
          type="number"
          step="0.01"
          placeholder={`Current: ${lc.lcValueUsd}`}
          value={newLcValueUsd}
          onChange={(e) => setNewLcValueUsd(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Extended Shipment Date"
            type="date"
            value={newShipmentDate}
            onChange={(e) => setNewShipmentDate(e.target.value)}
          />
          <InputField
            label="Extended Expiry Date"
            type="date"
            value={newExpiryDate}
            onChange={(e) => setNewExpiryDate(e.target.value)}
          />
        </div>
        <InputField
          label="Amendment Summary"
          required
          placeholder="e.g. Shipment extended by 15 days and value increased"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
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
            {isLoading ? 'Saving...' : 'Record Amendment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
