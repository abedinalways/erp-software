'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { useCreateBuyingHouseMutation } from '@/store/api/workflow.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function BuyingHouseModal({ open, onClose }: Props) {
  const [createBuyingHouse, { isLoading }] = useCreateBuyingHouseMutation();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createBuyingHouse({
        name: name.trim(),
        country: country.trim() || 'Bangladesh',
        contactPerson: contactPerson.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        address: address.trim() || undefined,
      }).unwrap();
      setName('');
      setContactPerson('');
      setPhone('');
      setEmail('');
      setAddress('');
      onClose();
    } catch {
      setError('Unable to add buying house.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Buying House">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Buying House Name"
            required
            placeholder="e.g. Li & Fung Bangladesh"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <InputField
            label="Country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Main Contact"
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
          />
          <InputField
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <InputField
            label="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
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
            {isLoading ? 'Saving...' : 'Add Buying House'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
