'use client';

import { useState, type FormEvent } from 'react';
import type { ComplianceStandard } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useAddSupplierCertificateMutation } from '@/store/api/manufacturing.api';
import { useGetSuppliersQuery } from '@/store/api/suppliers.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

const STANDARDS: { value: ComplianceStandard; label: string }[] = [
  { value: 'OEKO_TEX_100', label: 'OEKO-TEX® Standard 100' },
  { value: 'FSC', label: 'FSC (Forest Stewardship Council)' },
  { value: 'GRS', label: 'GRS (Global Recycled Standard)' },
  { value: 'GOTS', label: 'GOTS (Organic Textile)' },
  { value: 'ISO_9001', label: 'ISO 9001:2015' },
  { value: 'BSCI', label: 'amfori BSCI' },
];

export function CertificateModal({ open, onClose }: Props) {
  const [addCertificate, { isLoading }] = useAddSupplierCertificateMutation();
  const { data: suppliers } = useGetSuppliersQuery({ page: 1, limit: 100 });

  const [supplierId, setSupplierId] = useState('');
  const [standard, setStandard] = useState<ComplianceStandard>('OEKO_TEX_100');
  const [certificateNo, setCertificateNo] = useState('');
  const [issuedBy, setIssuedBy] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!supplierId || !certificateNo.trim() || !expiresAt) {
      setError('Select a supplier, certificate number, and expiry date.');
      return;
    }
    try {
      await addCertificate({
        supplierId,
        standard,
        certificateNo: certificateNo.trim(),
        issuedBy: issuedBy.trim() || undefined,
        expiresAt,
      }).unwrap();
      setCertificateNo('');
      setIssuedBy('');
      setExpiresAt('');
      onClose();
    } catch {
      setError('Unable to save supplier compliance certificate.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Supplier Compliance Certificate">
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          label="Supplier"
          value={supplierId}
          onChange={(e) => setSupplierId(e.target.value)}
          options={[
            { value: '', label: 'Select supplier' },
            ...(suppliers?.items ?? []).map((s) => ({
              value: s.id,
              label: s.name,
            })),
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Compliance Standard"
            value={standard}
            onChange={(e) => setStandard(e.target.value as ComplianceStandard)}
            options={STANDARDS}
          />
          <InputField
            label="Certificate Number"
            required
            placeholder="e.g. 11-67447"
            value={certificateNo}
            onChange={(e) => setCertificateNo(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Issuing Body"
            placeholder="e.g. Shirley Technologies / Hohenstein"
            value={issuedBy}
            onChange={(e) => setIssuedBy(e.target.value)}
          />
          <InputField
            label="Expiry Date"
            type="date"
            required
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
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
            {isLoading ? 'Saving...' : 'Save Certificate'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
