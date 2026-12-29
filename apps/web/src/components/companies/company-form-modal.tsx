'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  COMPANY_STATUSES,
  type CompanyRecord,
  type CompanyStatus,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useCreateCompanyMutation,
  useUpdateCompanyMutation,
} from '@/store/api/companies.api';

interface CompanyFormModalProps {
  open: boolean;
  editing: CompanyRecord | null;
  onClose: () => void;
}

const STATUS_OPTIONS = COMPANY_STATUSES.map((status) => ({
  value: status,
  label: status.charAt(0) + status.slice(1).toLowerCase(),
}));

export function CompanyFormModal({
  open,
  editing,
  onClose,
}: CompanyFormModalProps) {
  const [createCompany, { isLoading: isCreating }] = useCreateCompanyMutation();
  const [updateCompany, { isLoading: isUpdating }] = useUpdateCompanyMutation();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [creditLimitUsd, setCreditLimitUsd] = useState('');
  const [status, setStatus] = useState<CompanyStatus>('ACTIVE');
  const [contactName, setContactName] = useState('');
  const [contactDesignation, setContactDesignation] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (editing) {
      setName(editing.name);
      setCountry(editing.country);
      setWebsite(editing.website ?? '');
      setAddress(editing.address ?? '');
      setCreditLimitUsd(
        editing.creditLimitUsd !== null ? String(editing.creditLimitUsd) : '',
      );
      setStatus(editing.status);
    } else {
      setName('');
      setCountry('Bangladesh');
      setWebsite('');
      setAddress('');
      setCreditLimitUsd('');
      setStatus('ACTIVE');
      setContactName('');
      setContactDesignation('');
      setContactPhone('');
      setContactEmail('');
    }
  }, [editing, open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const parsedLimit =
        creditLimitUsd.trim() === '' ? null : Number(creditLimitUsd);

      if (editing) {
        await updateCompany({
          id: editing.id,
          body: {
            name: name.trim(),
            country: country.trim() || 'Bangladesh',
            website: website.trim() || null,
            address: address.trim() || null,
            creditLimitUsd: parsedLimit,
            status,
          },
        }).unwrap();
      } else {
        await createCompany({
          name: name.trim(),
          country: country.trim() || 'Bangladesh',
          website: website.trim() || null,
          address: address.trim() || null,
          creditLimitUsd: parsedLimit,
          primaryContact: {
            name: contactName.trim(),
            designation: contactDesignation.trim() || null,
            phone: contactPhone.trim(),
            email: contactEmail.trim() || null,
          },
        }).unwrap();
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not save company.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={editing ? `Edit ${editing.name}` : 'Add Buyer Company'}
      description="Garment factory buyer profile with credit limit and merchandiser contact."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Company Name"
            placeholder="Sparkle Knit Composite Limited"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <InputField
            label="Country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            required
          />
          <InputField
            label="Credit Limit (USD)"
            type="number"
            min="0"
            step="0.01"
            placeholder="Optional credit cap"
            value={creditLimitUsd}
            onChange={(e) => setCreditLimitUsd(e.target.value)}
          />
          <InputField
            label="Website"
            placeholder="https://example.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          {editing && (
            <SelectField
              label="Status"
              options={STATUS_OPTIONS}
              value={status}
              onChange={(e) => setStatus(e.target.value as CompanyStatus)}
            />
          )}
        </div>

        <InputField
          label="Factory / Office Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        {!editing && (
          <div className="space-y-3 border-t border-slate-200 pt-4">
            <p className="text-sm font-semibold text-slate-900">
              Primary Merchandiser Contact
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="Contact Name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                required
              />
              <InputField
                label="Designation"
                placeholder="Senior Merchandiser"
                value={contactDesignation}
                onChange={(e) => setContactDesignation(e.target.value)}
              />
              <InputField
                label="Phone"
                placeholder="+880 1XXX-XXXXXX"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
              />
              <InputField
                label="Email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            {editing ? 'Save Changes' : 'Create Company'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
