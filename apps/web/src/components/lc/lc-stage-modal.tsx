'use client';

import { useState, type FormEvent } from 'react';
import type { LcStatus, LetterOfCreditRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useUpdateLcStageMutation } from '@/store/api/commercial.api';
import { LC_STAGE_OPTIONS } from './lc-stage-badge';

interface Props {
  lc: LetterOfCreditRecord | null;
  onClose: () => void;
}

export function LcStageModal({ lc, onClose }: Props) {
  const [updateStage, { isLoading }] = useUpdateLcStageMutation();
  const [status, setStatus] = useState<LcStatus>(lc?.status ?? 'OPENED');
  const [maturityDate, setMaturityDate] = useState('');
  const [realizedAmountUsd, setRealizedAmountUsd] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!lc) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!lc) return;
    setError(null);
    try {
      await updateStage({
        id: lc.id,
        body: {
          status,
          maturityDate: maturityDate || undefined,
          realizedAmountUsd: realizedAmountUsd
            ? Number(realizedAmountUsd)
            : undefined,
          remarks: remarks.trim() || undefined,
        },
      }).unwrap();
      onClose();
    } catch {
      setError('Unable to update L/C stage.');
    }
  }

  return (
    <Modal open onClose={onClose} title={`Advance Stage — ${lc.lcNumber}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          label="7-Stage L/C Lifecycle Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as LcStatus)}
          options={LC_STAGE_OPTIONS}
        />

        {(status === 'ACCEPTED' || status === 'MATURED') && (
          <InputField
            label="Maturity Date (auto-calculated from tenor if blank)"
            type="date"
            value={maturityDate}
            onChange={(e) => setMaturityDate(e.target.value)}
          />
        )}

        {status === 'REALIZED' && (
          <InputField
            label="Realized Amount (USD)"
            type="number"
            step="0.01"
            placeholder={String(lc.lcValueUsd)}
            value={realizedAmountUsd}
            onChange={(e) => setRealizedAmountUsd(e.target.value)}
          />
        )}

        <InputField
          label="Stage Note"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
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
            {isLoading ? 'Updating...' : 'Save Stage'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
