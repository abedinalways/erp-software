'use client';

import { useState, type FormEvent } from 'react';
import type { AccountCategory, Currency } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useCreateBankAccountMutation } from '@/store/api/commercial.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_OPTIONS = [
  { value: 'BANK', label: 'Bank Account (L/C Eligible)' },
  { value: 'OVERDRAFT', label: 'Bank Overdraft (L/C Eligible)' },
  { value: 'MFS', label: 'Mobile Financial Service (bKash / Nagad)' },
  { value: 'CASH', label: 'Petty Cash / Vault' },
];

const CURRENCY_OPTIONS = [
  { value: 'BDT', label: 'BDT (৳)' },
  { value: 'USD', label: 'USD ($)' },
];

export function AccountFormModal({ open, onClose }: Props) {
  const [createAccount, { isLoading }] = useCreateBankAccountMutation();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AccountCategory>('BANK');
  const [currency, setCurrency] = useState<Currency>('BDT');
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [swiftCode, setSwiftCode] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [error, setError] = useState<string | null>(null);

  const isBankType = category === 'BANK' || category === 'OVERDRAFT';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createAccount({
        name: name.trim(),
        category,
        currency,
        bankName: bankName.trim() || undefined,
        branchName: branchName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        swiftCode: isBankType ? swiftCode.trim() || undefined : undefined,
        routingNumber: isBankType ? routingNumber.trim() || undefined : undefined,
        openingBalance: Number(openingBalance) || 0,
      }).unwrap();
      setName('');
      setBankName('');
      setBranchName('');
      setAccountNumber('');
      setSwiftCode('');
      setRoutingNumber('');
      setOpeningBalance('0');
      onClose();
    } catch {
      setError('Unable to create financial account. Please check the fields.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Financial Account">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Account Label"
            required
            placeholder="e.g. City Bank Gulshan B2B"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <SelectField
            label="Account Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as AccountCategory)}
            options={CATEGORY_OPTIONS}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            options={CURRENCY_OPTIONS}
          />
          <InputField
            label="Opening Balance"
            type="number"
            step="0.01"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
          />
        </div>

        {category !== 'CASH' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              label={category === 'MFS' ? 'Provider (bKash / Nagad)' : 'Bank Name'}
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
            />
            <InputField
              label={category === 'MFS' ? 'Merchant / Mobile No' : 'Account Number'}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
            />
          </div>
        )}

        {isBankType && (
          <div className="grid gap-3 sm:grid-cols-3">
            <InputField
              label="Branch"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
            />
            <InputField
              label="SWIFT Code"
              placeholder="CIBLBDDH"
              value={swiftCode}
              onChange={(e) => setSwiftCode(e.target.value)}
            />
            <InputField
              label="Routing No."
              value={routingNumber}
              onChange={(e) => setRoutingNumber(e.target.value)}
            />
          </div>
        )}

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
            {isLoading ? 'Saving...' : 'Create Account'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
