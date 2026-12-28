'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type ItemCatalogueRecord,
  type TrimUom,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useCreateItemCatalogueMutation,
  useUpdateItemCatalogueMutation,
} from '@/store/api/catalogues.api';

interface ItemFormModalProps {
  open: boolean;
  editing: ItemCatalogueRecord | null;
  onClose: () => void;
}

const UOM_OPTIONS = TRIM_UOMS.map((uom) => ({
  value: uom,
  label: `${TRIM_UOM_LABELS[uom].label} (${TRIM_UOM_LABELS[uom].shortLabel})`,
}));

export function ItemFormModal({ open, editing, onClose }: ItemFormModalProps) {
  const [createItem, { isLoading: isCreating }] = useCreateItemCatalogueMutation();
  const [updateItem, { isLoading: isUpdating }] = useUpdateItemCatalogueMutation();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Cords & Tapes');
  const [defaultUom, setDefaultUom] = useState<TrimUom>('yard');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (editing) {
      setCode(editing.code);
      setName(editing.name);
      setCategory(editing.category);
      setDefaultUom(editing.defaultUom);
      setDescription(editing.description ?? '');
    } else {
      setCode('');
      setName('');
      setCategory('Cords & Tapes');
      setDefaultUom('yard');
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
        category: category.trim(),
        defaultUom,
        description: description.trim() || null,
      };
      if (editing) {
        await updateItem({ id: editing.id, body: payload }).unwrap();
      } else {
        await createItem(payload).unwrap();
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not save trim item.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={editing ? `Edit ${editing.name}` : 'Add Trim Item'}
      description="Define a reusable garment trim with its standard unit of measure."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Item Code"
            placeholder="TRM-DRAW"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <InputField
            label="Item Name"
            placeholder="Drawstring"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <InputField
            label="Category"
            placeholder="Cords & Tapes"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
          <SelectField
            label="Default Unit (UOM)"
            options={UOM_OPTIONS}
            value={defaultUom}
            onChange={(e) => setDefaultUom(e.target.value as TrimUom)}
          />
        </div>

        <InputField
          label="Description"
          placeholder="Optional specification notes"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            {editing ? 'Save Changes' : 'Add Item'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
