'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { ProductionOrderRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useRecordProductionOutputMutation } from '@/store/api/production.api';

interface QcOutputModalProps {
  job: ProductionOrderRecord | null;
  onClose: () => void;
}

export function QcOutputModal({ job, onClose }: QcOutputModalProps) {
  const [recordOutput, { isLoading }] = useRecordProductionOutputMutation();
  const [goodQty, setGoodQty] = useState('');
  const [rejectedQty, setRejectedQty] = useState('0');
  const [logWastage, setLogWastage] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (job) {
      setGoodQty(String(Math.max(0, job.targetQty - job.goodQty)));
      setRejectedQty('0');
      setLogWastage(true);
    }
  }, [job]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!job) return;
    setErrorMessage(null);
    try {
      await recordOutput({
        id: job.id,
        body: {
          goodQty: Number(goodQty) || 0,
          rejectedQty: Number(rejectedQty) || 0,
          logRejectionToWastage: logWastage,
        },
      }).unwrap();
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not record QC output.'));
    }
  }

  return (
    <Modal
      open={Boolean(job)}
      onClose={onClose}
      size="md"
      title={`Log QC Output — ${job?.jobNumber ?? ''}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField label="Good Output Qty" type="number" min="0" step="0.01" value={goodQty} onChange={(e) => setGoodQty(e.target.value)} required />
          <InputField label="Rejected Qty" type="number" min="0" step="0.01" value={rejectedQty} onChange={(e) => setRejectedQty(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <input type="checkbox" checked={logWastage} onChange={(e) => setLogWastage(e.target.checked)} className="h-3.5 w-3.5 accent-[var(--erp-accent)]" />
          <span>Automatically log rejected quantity to Wastage stock</span>
        </label>
        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Save QC Entry</Button>
        </div>
      </form>
    </Modal>
  );
}
