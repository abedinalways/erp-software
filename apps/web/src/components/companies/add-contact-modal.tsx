'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useAddCompanyContactMutation } from '@/store/api/companies.api';

interface AddContactModalProps {
  open: boolean;
  companyId: string;
  onClose: () => void;
}

export function AddContactModal({
  open,
  companyId,
  onClose,
}: AddContactModalProps) {
  const [addContact, { isLoading }] = useAddCompanyContactMutation();
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      await addContact({
        companyId,
        body: {
          name: name.trim(),
          designation: designation.trim() || null,
          phone: phone.trim(),
          email: email.trim() || null,
          isPrimary,
        },
      }).unwrap();
      setName('');
      setDesignation('');
      setPhone('');
      setEmail('');
      setIsPrimary(false);
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not add contact.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Add Merchandiser Contact"
      description="Add an additional contact person for this buyer company."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <InputField
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <InputField
          label="Designation"
          placeholder="Merchandiser / Commercial Manager"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
        />
        <InputField
          label="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <InputField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isPrimary}
            onChange={(e) => setIsPrimary(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[var(--erp-accent)]"
          />
          <span>Set as primary contact</span>
        </label>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Add Contact
          </Button>
        </div>
      </form>
    </Modal>
  );
}
