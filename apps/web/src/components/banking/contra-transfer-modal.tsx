'use client';

import { useState, type FormEvent } from 'react';
import type { BankAccountRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useCreateAccountTransferMutation } from '@/store/api/commercial.api';

interface Props {
  open: boolean;
  onClose: () => void;
  accounts: BankAccountRecord[];
}

export function ContraTransferModal({ open, onClose, accounts }: Props) {
  const [createTransfer, { isLoading }] = useCreateAccountTransferMutation();
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeAccounts = accounts.filter((a) => a.isActive);
  const selectedFrom = activeAccounts.find((a) => a.id === fromAccountId);
  const destinationOptions = activeAccounts.filter(
    (a) =>
      a.id !== fromAccountId &&
      (!selectedFrom || a.currency === selectedFrom.currency),
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const numericAmount = Number(amount);
    if (!fromAccountId || !toAccountId || numericAmount <= 0) {
      setError('Select source, destination, and a valid transfer amount.');
      return;
    }
    try {
      await createTransfer({
        fromAccountId,
        toAccountId,
        amount: numericAmount,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      }).unwrap();
      setAmount('');
      setReference('');
      setNote('');
      onClose();
    } catch {
      setError('Transfer failed. Verify balance and matching currency.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Contra Fund Transfer">
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          label="From Account"
          value={fromAccountId}
          onChange={(e) => {
            setFromAccountId(e.target.value);
            setToAccountId('');
          }}
          options={[
            { value: '', label: 'Select source account' },
            ...activeAccounts.map((a) => ({
              value: a.id,
              label: `${a.name} (${a.currency} ${a.currentBalance.toLocaleString()})`,
            })),
          ]}
        />

        <SelectField
          label="To Account (Same Currency)"
          value={toAccountId}
          onChange={(e) => setToAccountId(e.target.value)}
          options={[
            { value: '', label: 'Select destination account' },
            ...destinationOptions.map((a) => ({
              value: a.id,
              label: `${a.name} (${a.currency} ${a.currentBalance.toLocaleString()})`,
            })),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label={`Amount${selectedFrom ? ` (${selectedFrom.currency})` : ''}`}
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <InputField
            label="Cheque / Ref No."
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </div>

        <InputField
          label="Narration / Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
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
            {isLoading ? 'Transferring...' : 'Execute Transfer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
