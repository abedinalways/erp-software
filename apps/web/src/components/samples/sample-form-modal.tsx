'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  SAMPLE_STATUSES,
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type SampleRequestRecord,
  type SampleStatus,
  type TrimUom,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetItemCatalogueQuery } from '@/store/api/catalogues.api';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import {
  useCreateSampleMutation,
  useUpdateSampleMutation,
} from '@/store/api/samples.api';

interface SampleFormModalProps {
  open: boolean;
  editing: SampleRequestRecord | null;
  onClose: () => void;
}

const UOM_OPTIONS = TRIM_UOMS.map((uom) => ({
  value: uom,
  label: `${TRIM_UOM_LABELS[uom].label} (${TRIM_UOM_LABELS[uom].shortLabel})`,
}));

const STATUS_OPTIONS = SAMPLE_STATUSES.map((status) => ({
  value: status,
  label: status.replace(/_/g, ' '),
}));

export function SampleFormModal({
  open,
  editing,
  onClose,
}: SampleFormModalProps) {
  const { data: companies } = useGetCompaniesQuery({ page: 1, limit: 100, status: 'ACTIVE' });
  const { data: catalogue } = useGetItemCatalogueQuery({ page: 1, limit: 100 });
  const [createSample, { isLoading: isCreating }] = useCreateSampleMutation();
  const [updateSample, { isLoading: isUpdating }] = useUpdateSampleMutation();

  const [companyId, setCompanyId] = useState('');
  const [itemCatalogueId, setItemCatalogueId] = useState('');
  const [itemName, setItemName] = useState('');
  const [endBuyer, setEndBuyer] = useState('');
  const [styleNumber, setStyleNumber] = useState('');
  const [color, setColor] = useState('');
  const [measurement, setMeasurement] = useState('');
  const [uom, setUom] = useState<TrimUom>('yard');
  const [quantity, setQuantity] = useState('50');
  const [materialCostUsd, setMaterialCostUsd] = useState('0.0300');
  const [overheadCostUsd, setOverheadCostUsd] = useState('0.0150');
  const [quotedRateUsd, setQuotedRateUsd] = useState('0.0650');
  const [status, setStatus] = useState<SampleStatus>('REQUESTED');
  const [targetDate, setTargetDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (editing) {
      setCompanyId(editing.companyId);
      setItemCatalogueId(editing.itemCatalogueId ?? '');
      setItemName(editing.itemName);
      setEndBuyer(editing.endBuyer ?? '');
      setStyleNumber(editing.styleNumber ?? '');
      setColor(editing.color ?? '');
      setMeasurement(editing.measurement ?? '');
      setUom(editing.uom);
      setQuantity(String(editing.quantity));
      setMaterialCostUsd(String(editing.materialCostUsd));
      setOverheadCostUsd(String(editing.overheadCostUsd));
      setQuotedRateUsd(String(editing.quotedRateUsd));
      setStatus(editing.status);
      setTargetDate(editing.targetDate ? editing.targetDate.slice(0, 10) : '');
      setRemarks(editing.remarks ?? '');
    } else {
      setCompanyId(companies?.items[0]?.id ?? '');
      setItemCatalogueId('');
      setItemName('');
      setEndBuyer('');
      setStyleNumber('');
      setColor('');
      setMeasurement('');
      setUom('yard');
      setQuantity('50');
      setMaterialCostUsd('0.0300');
      setOverheadCostUsd('0.0150');
      setQuotedRateUsd('0.0650');
      setStatus('REQUESTED');
      setTargetDate('');
      setRemarks('');
    }
  }, [editing, open, companies]);

  function handleCataloguePick(selectedId: string) {
    setItemCatalogueId(selectedId);
    const match = catalogue?.items.find((item) => item.id === selectedId);
    if (match) {
      setItemName(match.name);
      setUom(match.defaultUom);
    }
  }

  const companyOptions = (companies?.items ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const catalogueOptions = [
    { value: '', label: 'Select from Item Catalogue (optional)' },
    ...(catalogue?.items ?? []).map((item) => ({
      value: item.id,
      label: `${item.code} — ${item.name}`,
    })),
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const common = {
        itemCatalogueId: itemCatalogueId || null,
        itemName: itemName.trim(),
        endBuyer: endBuyer.trim() || null,
        styleNumber: styleNumber.trim() || null,
        color: color.trim() || null,
        measurement: measurement.trim() || null,
        uom,
        quantity: Number(quantity) || 1,
        materialCostUsd: Number(materialCostUsd) || 0,
        overheadCostUsd: Number(overheadCostUsd) || 0,
        quotedRateUsd: Number(quotedRateUsd) || 0,
        targetDate: targetDate ? new Date(targetDate).toISOString() : null,
        remarks: remarks.trim() || null,
      };

      if (editing) {
        await updateSample({
          id: editing.id,
          body: { ...common, status },
        }).unwrap();
      } else {
        await createSample({ companyId, ...common }).unwrap();
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not save sample request.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={editing ? `Sample ${editing.sampleNumber}` : 'New Sample & Costing Sheet'}
      description="Track sample development, 4-decimal costing breakdown, and buyer approval."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {!editing && (
            <SelectField
              label="Buyer Company"
              options={
                companyOptions.length > 0
                  ? companyOptions
                  : [{ value: '', label: 'Create an active company first' }]
              }
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              required
            />
          )}
          <SelectField
            label="Master Trim Item"
            options={catalogueOptions}
            value={itemCatalogueId}
            onChange={(e) => handleCataloguePick(e.target.value)}
          />
          <InputField
            label="Item Name"
            placeholder="Flat Cotton Drawstring"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            required
          />
          <InputField
            label="End Buyer / Brand"
            placeholder="H&M / Zara / Best & Less"
            value={endBuyer}
            onChange={(e) => setEndBuyer(e.target.value)}
          />
          <InputField
            label="Style Number"
            value={styleNumber}
            onChange={(e) => setStyleNumber(e.target.value)}
          />
          <InputField
            label="Color / Shade"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
          <InputField
            label="Measurement / Spec"
            placeholder="Width 10mm"
            value={measurement}
            onChange={(e) => setMeasurement(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Sample Qty"
              type="number"
              min="0.01"
              step="0.01"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            <SelectField
              label="UOM"
              options={UOM_OPTIONS}
              value={uom}
              onChange={(e) => setUom(e.target.value as TrimUom)}
            />
          </div>
        </div>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <InputField
            label="Material Cost (USD)"
            type="number"
            min="0"
            step="0.0001"
            value={materialCostUsd}
            onChange={(e) => setMaterialCostUsd(e.target.value)}
          />
          <InputField
            label="Overhead Cost (USD)"
            type="number"
            min="0"
            step="0.0001"
            value={overheadCostUsd}
            onChange={(e) => setOverheadCostUsd(e.target.value)}
          />
          <InputField
            label="Quoted Rate (USD)"
            type="number"
            min="0"
            step="0.0001"
            value={quotedRateUsd}
            onChange={(e) => setQuotedRateUsd(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Target Submission Date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
          {editing && (
            <SelectField
              label="Approval Status"
              options={STATUS_OPTIONS}
              value={status}
              onChange={(e) => setStatus(e.target.value as SampleStatus)}
            />
          )}
        </div>

        <InputField
          label="Remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            {editing ? 'Save Changes' : 'Create Sample'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
