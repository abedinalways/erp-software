'use client';

import { useState, type FormEvent } from 'react';
import type { BuyerBillRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import {
  useListBankAccountsQuery,
  useRecordBillPaymentMutation,
} from '@/store/api/commercial.api';

interface Props {
  bill: BuyerBillRecord | null;
  onClose: () => void;
}

export function BillPaymentModal({ bill, onClose }: Props) {
  const [recordPayment, { isLoading }] = useRecordBillPaymentMutation();
  const { data: accounts = [] } = useListBankAccountsQuery();
  const [bankAccountId, setBankAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [bankCharge, setBankCharge] = useState('0');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!bill) return null;

  const matchingAccounts = accounts.filter(
    (a) => a.isActive && a.currency === bill.currency,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!bill) return;
    setError(null);
    const numericAmount = Number(amount) || bill.dueAmount;
    if (!bankAccountId || numericAmount <= 0) {
      setError('Select a matching-currency account and enter payment amount.');
      return;
    }
    try {
      await recordPayment({
        id: bill.id,
        body: {
          bankAccountId,
          amount: numericAmount,
          bankCharge: Number(bankCharge) || 0,
          reference: reference.trim() || undefined,
          note: note.trim() || undefined,
        },
      }).unwrap();
      setAmount('');
      setBankCharge('0');
      setReference('');
      setNote('');
      onClose();
    } catch {
      setError('Unable to record payment. Check amount and account currency.');
    }
  }

  return (
    <Modal open onClose={onClose} title={`Record Payment — ${bill.billNumber}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
          Due Balance:{' '}
          <span className="font-mono font-bold text-slate-900">
            {bill.currency}{' '}
            {bill.dueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </div>

        <SelectField
          label={`Receiving Account (${bill.currency} only)`}
          value={bankAccountId}
          onChange={(e) => setBankAccountId(e.target.value)}
          options={[
            { value: '', label: `Select ${bill.currency} account` },
            ...matchingAccounts.map((a) => ({
              value: a.id,
              label: `${a.name} (${a.category})`,
            })),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label={`Gross Realized (${bill.currency})`}
            type="number"
            step="0.01"
            placeholder={String(bill.dueAmount)}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <InputField
            label={`Bank Charge (${bill.currency})`}
            type="number"
            step="0.01"
            value={bankCharge}
            onChange={(e) => setBankCharge(e.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Bank Ref / TT / Cheque #"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <InputField
            label="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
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
            {isLoading ? 'Posting...' : 'Post Receipt'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
