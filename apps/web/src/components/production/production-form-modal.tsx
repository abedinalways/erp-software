'use client';

import { useState, type FormEvent } from 'react';
import {
  PRODUCTION_DEPARTMENTS,
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type TrimUom,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useCreateProductionOrderMutation } from '@/store/api/production.api';

interface ProductionFormModalProps {
  open: boolean;
  onClose: () => void;
}

const DEPT_OPTIONS = PRODUCTION_DEPARTMENTS.map((d) => ({ value: d, label: d }));
const UOM_OPTIONS = TRIM_UOMS.map((u) => ({
  value: u,
  label: `${TRIM_UOM_LABELS[u].label} (${TRIM_UOM_LABELS[u].shortLabel})`,
}));

export function ProductionFormModal({
  open,
  onClose,
}: ProductionFormModalProps) {
  const [createJob, { isLoading }] = useCreateProductionOrderMutation();
  const [itemName, setItemName] = useState('');
  const [department, setDepartment] = useState<string>(PRODUCTION_DEPARTMENTS[0]);
  const [machineName, setMachineName] = useState('');
  const [color, setColor] = useState('');
  const [measurement, setMeasurement] = useState('');
  const [uom, setUom] = useState<TrimUom>('yard');
  const [targetQty, setTargetQty] = useState('1000');
  const [targetDate, setTargetDate] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    try {
      await createJob({
        itemName: itemName.trim(),
        department,
        machineName: machineName.trim() || null,
        color: color.trim() || null,
        measurement: measurement.trim() || null,
        uom,
        targetQty: Number(targetQty) || 1,
        targetDate: targetDate ? new Date(targetDate).toISOString() : null,
      }).unwrap();
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not create production job.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="New Production Job Card"
      description="Start an order-linked or make-to-stock factory production run."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField label="Trim Item Name" value={itemName} onChange={(e) => setItemName(e.target.value)} required />
          <SelectField label="Production Section" options={DEPT_OPTIONS} value={department} onChange={(e) => setDepartment(e.target.value)} />
          <InputField label="Machine / Line" placeholder="Braiding Machine #04" value={machineName} onChange={(e) => setMachineName(e.target.value)} />
          <InputField label="Color / Shade" value={color} onChange={(e) => setColor(e.target.value)} />
          <InputField label="Measurement / Spec" value={measurement} onChange={(e) => setMeasurement(e.target.value)} />
          <SelectField label="Unit (UOM)" options={UOM_OPTIONS} value={uom} onChange={(e) => setUom(e.target.value as TrimUom)} />
          <InputField label="Target Quantity" type="number" min="0.01" step="0.01" value={targetQty} onChange={(e) => setTargetQty(e.target.value)} required />
          <InputField label="Target Completion Date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Create Job Card</Button>
        </div>
      </form>
    </Modal>
  );
}
