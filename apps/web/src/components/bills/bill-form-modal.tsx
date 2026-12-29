'use client';

import { useState, type FormEvent } from 'react';
import type { BillType, Currency } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import {
  useCreateBuyerBillMutation,
  useListLcsQuery,
  useListUnbilledChallansQuery,
} from '@/store/api/commercial.api';
import { useGetCompaniesQuery } from '@/store/api/companies.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function BillFormModal({ open, onClose }: Props) {
  const [createBill, { isLoading }] = useCreateBuyerBillMutation();
  const { data: companies } = useGetCompaniesQuery({ page: 1, limit: 100 });

  const [companyId, setCompanyId] = useState('');
  const [billType, setBillType] = useState<BillType>('LC_COMMERCIAL');
  const [lcId, setLcId] = useState('');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [exchangeRateBdt, setExchangeRateBdt] = useState('120');
  const [dueDate, setDueDate] = useState('');
  const [selectedChallanIds, setSelectedChallanIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: unbilledChallans = [] } = useListUnbilledChallansQuery(
    companyId || undefined,
    { skip: !companyId },
  );
  const { data: lcs } = useListLcsQuery(
    { page: 1, limit: 50, companyId: companyId || undefined },
    { skip: !companyId },
  );

  function toggleChallan(id: string) {
    setSelectedChallanIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  const estimatedUsd = unbilledChallans
    .filter((c) => selectedChallanIds.includes(c.id))
    .reduce((sum, c) => sum + c.estimatedAmountUsd, 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!companyId || selectedChallanIds.length === 0) {
      setError('Select a buyer and at least one delivered, unbilled challan.');
      return;
    }
    try {
      await createBill({
        companyId,
        billType,
        lcId: lcId || undefined,
        currency,
        exchangeRateBdt:
          currency === 'BDT' ? Number(exchangeRateBdt) || 120 : undefined,
        dueDate: dueDate || undefined,
        challanIds: selectedChallanIds,
        notes: notes.trim() || undefined,
      }).unwrap();
      setSelectedChallanIds([]);
      setNotes('');
      onClose();
    } catch {
      setError('Unable to generate buyer bill. Verify selected challans.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Generate Buyer Bill">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Buyer Company"
            value={companyId}
            onChange={(e) => {
              setCompanyId(e.target.value);
              setLcId('');
              setSelectedChallanIds([]);
            }}
            options={[
              { value: '', label: 'Select buyer company' },
              ...(companies?.items ?? []).map((c) => ({
                value: c.id,
                label: c.name,
              })),
            ]}
          />
          <SelectField
            label="Bill Type"
            value={billType}
            onChange={(e) => setBillType(e.target.value as BillType)}
            options={[
              { value: 'LC_COMMERCIAL', label: 'L/C Commercial Bill' },
              { value: 'CASH_INVOICE', label: 'Cash / Direct Invoice' },
            ]}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <SelectField
            label="Link Master L/C (Optional)"
            value={lcId}
            onChange={(e) => setLcId(e.target.value)}
            options={[
              { value: '', label: 'No L/C linked' },
              ...(lcs?.items ?? []).map((item) => ({
                value: item.id,
                label: item.lcNumber,
              })),
            ]}
          />
          <SelectField
            label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            options={[
              { value: 'USD', label: 'USD ($)' },
              { value: 'BDT', label: 'BDT (৳)' },
            ]}
          />
          {currency === 'BDT' ? (
            <InputField
              label="FX Rate (BDT / USD)"
              type="number"
              step="0.01"
              value={exchangeRateBdt}
              onChange={(e) => setExchangeRateBdt(e.target.value)}
            />
          ) : (
            <InputField
              label="Due Date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          )}
        </div>

        {companyId && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Unbilled Delivered Challans</span>
              <span className="font-mono text-blue-700">
                Selected: ${estimatedUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            {unbilledChallans.length === 0 ? (
              <p className="text-xs text-slate-500">
                No delivered unbilled challans available for this buyer.
              </p>
            ) : (
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {unbilledChallans.map((chl) => (
                  <label
                    key={chl.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-2xs"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedChallanIds.includes(chl.id)}
                        onChange={() => toggleChallan(chl.id)}
                      />
                      <span className="font-mono font-semibold text-slate-900">
                        {chl.challanNumber}
                      </span>
                      <span className="text-slate-400">({chl.gatePassNumber})</span>
                    </span>
                    <span className="font-mono text-slate-700">
                      ${chl.estimatedAmountUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <InputField
          label="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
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
            {isLoading ? 'Generating...' : 'Generate Bill'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
