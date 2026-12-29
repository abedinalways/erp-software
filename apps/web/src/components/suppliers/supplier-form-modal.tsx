'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { SupplierRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
} from '@/store/api/suppliers.api';

interface SupplierFormModalProps {
  open: boolean;
  editing: SupplierRecord | null;
  onClose: () => void;
}

export function SupplierFormModal({
  open,
  editing,
  onClose,
}: SupplierFormModalProps) {
  const [createSupplier, { isLoading: isCreating }] = useCreateSupplierMutation();
  const [updateSupplier, { isLoading: isUpdating }] = useUpdateSupplierMutation();
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [leadTimeDays, setLeadTimeDays] = useState('7');
  const [rating, setRating] = useState('5');
  const [address, setAddress] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (editing) {
      setName(editing.name);
      setContactPerson(editing.contactPerson ?? '');
      setPhone(editing.phone ?? '');
      setEmail(editing.email ?? '');
      setLeadTimeDays(editing.leadTimeDays !== null ? String(editing.leadTimeDays) : '');
      setRating(editing.rating !== null ? String(editing.rating) : '');
      setAddress(editing.address ?? '');
    } else {
      setName('');
      setContactPerson('');
      setPhone('');
      setEmail('');
      setLeadTimeDays('7');
      setRating('5');
      setAddress('');
    }
  }, [editing, open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const payload = {
        name: name.trim(),
        contactPerson: contactPerson.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
        address: address.trim() || null,
        leadTimeDays: leadTimeDays.trim() ? Number(leadTimeDays) : null,
        rating: rating.trim() ? Number(rating) : null,
      };
      if (editing) {
        await updateSupplier({ id: editing.id, body: payload }).unwrap();
      } else {
        await createSupplier(payload).unwrap();
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not save supplier.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={editing ? `Edit ${editing.name}` : 'Add Supplier'}
      description="Yarn, chemical, rubber, or outsourced trims vendor."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField label="Supplier Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <InputField label="Contact Person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
          <InputField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <InputField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <InputField label="Lead Time (Days)" type="number" min="0" value={leadTimeDays} onChange={(e) => setLeadTimeDays(e.target.value)} />
          <InputField label="Rating (1–5)" type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} />
        </div>
        <InputField label="Address" value={address} onChange={(e) => setAddress(e.target.value)} />

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            {editing ? 'Save Changes' : 'Add Supplier'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
