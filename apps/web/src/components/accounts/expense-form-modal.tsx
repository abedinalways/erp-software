'use client';

import { useState, type FormEvent } from 'react';
import type { Currency, ExpenseCategory } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { useCreateExpenseMutation } from '@/store/api/accounts.api';
import { useListBankAccountsQuery } from '@/store/api/commercial.api';
import { EXPENSE_CATEGORY_OPTIONS } from './expense-categories';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ExpenseFormModal({ open, onClose }: Props) {
  const [createExpense, { isLoading }] = useCreateExpenseMutation();
  const { data: accounts = [] } = useListBankAccountsQuery();

  const [category, setCategory] = useState<ExpenseCategory>('UTILITIES');
  const [title, setTitle] = useState('');
  const [boughtFrom, setBoughtFrom] = useState('');
  const [currency, setCurrency] = useState<Currency>('BDT');
  const [amount, setAmount] = useState('');
  const [bankAccountId, setBankAccountId] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [reference, setReference] = useState('');
  const [error, setError] = useState<string | null>(null);

  const matchingAccounts = accounts.filter(
    (a) => a.isActive && a.currency === currency,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const numericAmount = Number(amount);
    if (!title.trim() || numericAmount <= 0) {
      setError('Enter an expense description and valid amount.');
      return;
    }
    try {
      await createExpense({
        category,
        title: title.trim(),
        boughtFrom: boughtFrom.trim() || undefined,
        currency,
        amount: numericAmount,
        bankAccountId: bankAccountId || undefined,
        expenseDate: expenseDate || undefined,
        reference: reference.trim() || undefined,
      }).unwrap();
      setTitle('');
      setBoughtFrom('');
      setAmount('');
      setReference('');
      onClose();
    } catch {
      setError('Unable to log expense. Check account balance and currency.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Operating Expense">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            options={EXPENSE_CATEGORY_OPTIONS}
          />
          <SelectField
            label="Currency"
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value as Currency);
              setBankAccountId('');
            }}
            options={[
              { value: 'BDT', label: 'BDT (৳)' },
              { value: 'USD', label: 'USD ($)' },
            ]}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="What For / Description"
            required
            placeholder="e.g. Savar Factory Electricity Bill"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <InputField
            label="Bought From / Shop (Optional)"
            placeholder="Vendor or shop name"
            value={boughtFrom}
            onChange={(e) => setBoughtFrom(e.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label={`Amount (${currency})`}
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <InputField
            label="Expense Date"
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Paid From Account (Optional)"
            value={bankAccountId}
            onChange={(e) => setBankAccountId(e.target.value)}
            options={[
              { value: '', label: 'Record without account debit' },
              ...matchingAccounts.map((a) => ({
                value: a.id,
                label: `${a.name} (${a.currentBalance.toLocaleString()})`,
              })),
            ]}
          />
          <InputField
            label="Voucher / Ref #"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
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
            {isLoading ? 'Saving...' : 'Save Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
