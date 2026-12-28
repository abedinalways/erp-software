'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type RmCatalogueRecord,
  type TrimUom,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useCreateRmCatalogueMutation,
  useUpdateRmCatalogueMutation,
} from '@/store/api/catalogues.api';

interface RmFormModalProps {
  open: boolean;
  editing: RmCatalogueRecord | null;
  onClose: () => void;
}

const UOM_OPTIONS = TRIM_UOMS.map((uom) => ({
  value: uom,
  label: `${TRIM_UOM_LABELS[uom].label} (${TRIM_UOM_LABELS[uom].shortLabel})`,
}));

export function RmFormModal({ open, editing, onClose }: RmFormModalProps) {
  const [createRm, { isLoading: isCreating }] = useCreateRmCatalogueMutation();
  const [updateRm, { isLoading: isUpdating }] = useUpdateRmCatalogueMutation();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [countSpec, setCountSpec] = useState('');
  const [defaultUom, setDefaultUom] = useState<TrimUom>('kg');
  const [reorderLevel, setReorderLevel] = useState('50');
  const [trackColorAndLot, setTrackColorAndLot] = useState(true);
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (editing) {
      setCode(editing.code);
      setName(editing.name);
      setCountSpec(editing.countSpec ?? '');
      setDefaultUom(editing.defaultUom);
      setReorderLevel(String(editing.reorderLevel));
      setTrackColorAndLot(editing.trackColorAndLot);
      setDescription(editing.description ?? '');
    } else {
      setCode('');
      setName('');
      setCountSpec('');
      setDefaultUom('kg');
      setReorderLevel('50');
      setTrackColorAndLot(true);
      setDescription('');
    }
  }, [editing, open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const payload = {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        countSpec: countSpec.trim() || null,
        defaultUom,
        reorderLevel: Number(reorderLevel) || 0,
        trackColorAndLot,
        description: description.trim() || null,
      };
      if (editing) {
        await updateRm({ id: editing.id, body: payload }).unwrap();
      } else {
        await createRm(payload).unwrap();
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not save raw material.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={editing ? `Edit ${editing.name}` : 'Add Raw Material'}
      description="Configure yarn, rubber, paper, or chemical master specifications."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Material Code"
            placeholder="RM-POLY-150D"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <InputField
            label="Material Name"
            placeholder="Polyester Yarn"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <InputField
            label="Count / Spec"
            placeholder="150 DNR / 42 Gauge"
            value={countSpec}
            onChange={(e) => setCountSpec(e.target.value)}
          />
          <SelectField
            label="Default Unit (UOM)"
            options={UOM_OPTIONS}
            value={defaultUom}
            onChange={(e) => setDefaultUom(e.target.value as TrimUom)}
          />
          <InputField
            label="Reorder Alert Level"
            type="number"
            min="0"
            step="0.01"
            value={reorderLevel}
            onChange={(e) => setReorderLevel(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={trackColorAndLot}
            onChange={(e) => setTrackColorAndLot(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[var(--erp-accent)]"
          />
          <span>Track stock separately by Color/Shade and Dye Lot</span>
        </label>

        <InputField
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            {editing ? 'Save Changes' : 'Add Material'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
