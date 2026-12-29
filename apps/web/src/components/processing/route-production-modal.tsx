'use client';

import { useState, type FormEvent } from 'react';
import type { ProcessingItemRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useRouteToProductionMutation } from '@/store/api/workflow.api';

interface Props {
  item: ProcessingItemRecord | null;
  onClose: () => void;
}

const DEPARTMENTS = [
  { value: 'Braiding & Drawstring', label: 'Braiding & Drawstring' },
  { value: 'Needle Loom / Tape', label: 'Needle Loom / Tape' },
  { value: 'Crochet & Elastic', label: 'Crochet & Elastic' },
  { value: 'Tipping & Finishing', label: 'Tipping & Finishing' },
  { value: 'Jacquard & Labels', label: 'Jacquard & Labels' },
];

export function RouteProductionModal({ item, onClose }: Props) {
  const [routeToProduction, { isLoading }] = useRouteToProductionMutation();
  const [department, setDepartment] = useState('Braiding & Drawstring');
  const [machineName, setMachineName] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!item) return null;
  const remaining = Math.max(0, item.orderedQty - item.readyQty);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!item) return;
    setError(null);
    try {
      await routeToProduction({
        itemId: item.id,
        body: {
          department,
          machineName: machineName.trim() || undefined,
          targetDate: targetDate || undefined,
        },
      }).unwrap();
      setMachineName('');
      setTargetDate('');
      onClose();
    } catch {
      setError('Unable to queue production job for this item.');
    }
  }

  return (
    <Modal open onClose={onClose} title="Send to Production">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
          Queues{' '}
          <span className="font-mono font-bold text-slate-900">
            {remaining.toLocaleString()} {item.uom}
          </span>{' '}
          of <span className="font-semibold">{item.itemName}</span> ({item.orderNumber})
        </div>

        <SelectField
          label="Factory Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          options={DEPARTMENTS}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Machine / Line (Optional)"
            placeholder="e.g. Crochet Machine-03"
            value={machineName}
            onChange={(e) => setMachineName(e.target.value)}
          />
          <InputField
            label="Target Date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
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
            {isLoading ? 'Queueing...' : 'Add to Production'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
