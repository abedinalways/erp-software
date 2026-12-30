'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import { useCreateLabDipMutation } from '@/store/api/manufacturing.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function LabDipModal({ open, onClose }: Props) {
  const [createLabDip, { isLoading }] = useCreateLabDipMutation();
  const { data: factories } = useGetCompaniesQuery({ page: 1, limit: 100 });

  const [companyId, setCompanyId] = useState('');
  const [buyerBrand, setBuyerBrand] = useState('');
  const [styleNumber, setStyleNumber] = useState('');
  const [colorName, setColorName] = useState('');
  const [pantoneRef, setPantoneRef] = useState('');
  const [shadeOption, setShadeOption] = useState('Shade A');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!companyId || !colorName.trim()) {
      setError('Select a factory and enter the target color name.');
      return;
    }
    try {
      await createLabDip({
        companyId,
        buyerBrand: buyerBrand.trim() || undefined,
        styleNumber: styleNumber.trim() || undefined,
        colorName: colorName.trim(),
        pantoneRef: pantoneRef.trim() || undefined,
        shadeOption: shadeOption.trim() || 'Shade A',
        remarks: remarks.trim() || undefined,
      }).unwrap();
      setColorName('');
      setPantoneRef('');
      setRemarks('');
      onClose();
    } catch {
      setError('Unable to create lab-dip shade request.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="New Lab-Dip / Dyeing Shade Card">
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          label="Factory"
          value={companyId}
          onChange={(e) => setCompanyId(e.target.value)}
          options={[
            { value: '', label: 'Select factory' },
            ...(factories?.items ?? []).map((f) => ({
              value: f.id,
              label: f.name,
            })),
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Global Buyer Brand"
            placeholder="e.g. H&M, KIABI, C&A"
            value={buyerBrand}
            onChange={(e) => setBuyerBrand(e.target.value)}
          />
          <InputField
            label="Style #"
            value={styleNumber}
            onChange={(e) => setStyleNumber(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <InputField
            label="Color Name"
            required
            placeholder="Navy Blue"
            value={colorName}
            onChange={(e) => setColorName(e.target.value)}
          />
          <InputField
            label="Pantone / TCX Ref"
            placeholder="19-4024 TCX"
            value={pantoneRef}
            onChange={(e) => setPantoneRef(e.target.value)}
          />
          <SelectField
            label="Shade Option"
            value={shadeOption}
            onChange={(e) => setShadeOption(e.target.value)}
            options={[
              { value: 'Shade A', label: 'Shade A' },
              { value: 'Shade B', label: 'Shade B' },
              { value: 'Shade C', label: 'Shade C' },
            ]}
          />
        </div>
        <InputField
          label="Lab / Dyeing Note"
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
            {isLoading ? 'Saving...' : 'Create Lab-Dip'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
