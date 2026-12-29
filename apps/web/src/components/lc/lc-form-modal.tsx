'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import {
  useCreateLcMutation,
  useListBankAccountsQuery,
} from '@/store/api/commercial.api';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import { useGetProformaInvoicesQuery } from '@/store/api/pi.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function LcFormModal({ open, onClose }: Props) {
  const [createLc, { isLoading }] = useCreateLcMutation();
  const { data: companies } = useGetCompaniesQuery({ page: 1, limit: 100 });
  const { data: lcBanks = [] } = useListBankAccountsQuery({
    onlyLcEligible: true,
  });

  const [lcNumber, setLcNumber] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [beneficiaryAccountId, setBeneficiaryAccountId] = useState('');
  const [issuingBank, setIssuingBank] = useState('');
  const [advisingBank, setAdvisingBank] = useState('');
  const [tenorDays, setTenorDays] = useState('90');
  const [shipmentDate, setShipmentDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [lcValueUsd, setLcValueUsd] = useState('');
  const [selectedPiIds, setSelectedPiIds] = useState<string[]>([]);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: pis } = useGetProformaInvoicesQuery(
    { page: 1, limit: 100, companyId: companyId || undefined },
    { skip: !companyId },
  );

  function togglePi(id: string) {
    setSelectedPiIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!companyId || selectedPiIds.length === 0) {
      setError('Select a buyer company and at least one Proforma Invoice.');
      return;
    }
    const totalVal =
      Number(lcValueUsd) ||
      (pis?.items ?? [])
        .filter((pi) => selectedPiIds.includes(pi.id))
        .reduce((sum, pi) => sum + pi.piValueUsd, 0);

    try {
      await createLc({
        lcNumber: lcNumber.trim(),
        companyId,
        beneficiaryAccountId: beneficiaryAccountId || undefined,
        issuingBank: issuingBank.trim(),
        advisingBank: advisingBank.trim() || undefined,
        tenorDays: Number(tenorDays) || 90,
        shipmentDate: shipmentDate || undefined,
        expiryDate: expiryDate || undefined,
        lcValueUsd: totalVal,
        piIds: selectedPiIds,
        remarks: remarks.trim() || undefined,
      }).unwrap();
      setLcNumber('');
      setSelectedPiIds([]);
      setLcValueUsd('');
      setRemarks('');
      onClose();
    } catch {
      setError('Failed to open L/C. Check duplicate L/C number or fields.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Open Back-to-Back Master L/C">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="L/C Number"
            required
            placeholder="e.g. 0123-26-04-00981"
            value={lcNumber}
            onChange={(e) => setLcNumber(e.target.value)}
          />
          <SelectField
            label="Buyer Company"
            value={companyId}
            onChange={(e) => {
              setCompanyId(e.target.value);
              setSelectedPiIds([]);
            }}
            options={[
              { value: '', label: 'Select buyer company' },
              ...(companies?.items ?? []).map((c) => ({
                value: c.id,
                label: c.name,
              })),
            ]}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Buyer Issuing Bank"
            required
            placeholder="e.g. HSBC Bangladesh"
            value={issuingBank}
            onChange={(e) => setIssuingBank(e.target.value)}
          />
          <SelectField
            label="Our Beneficiary Bank (L/C Eligible)"
            value={beneficiaryAccountId}
            onChange={(e) => setBeneficiaryAccountId(e.target.value)}
            options={[
              { value: '', label: 'Select L/C eligible bank' },
              ...lcBanks.map((b) => ({
                value: b.id,
                label: `${b.name}${b.swiftCode ? ` (${b.swiftCode})` : ''}`,
              })),
            ]}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <InputField
            label="L/C Value (USD)"
            type="number"
            step="0.01"
            placeholder="Auto from PIs"
            value={lcValueUsd}
            onChange={(e) => setLcValueUsd(e.target.value)}
          />
          <InputField
            label="Tenor (Days)"
            type="number"
            value={tenorDays}
            onChange={(e) => setTenorDays(e.target.value)}
          />
          <InputField
            label="Advising Bank"
            value={advisingBank}
            onChange={(e) => setAdvisingBank(e.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Last Shipment Date"
            type="date"
            value={shipmentDate}
            onChange={(e) => setShipmentDate(e.target.value)}
          />
          <InputField
            label="Expiry Date"
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>

        {companyId && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-xs font-semibold text-slate-700">
              Link Proforma Invoices (Multi-PI Supported)
            </p>
            {(pis?.items ?? []).length === 0 ? (
              <p className="text-xs text-slate-500">
                No Proforma Invoices found for this buyer yet.
              </p>
            ) : (
              <div className="max-h-36 space-y-1.5 overflow-y-auto">
                {(pis?.items ?? []).map((pi) => (
                  <label
                    key={pi.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-2xs"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedPiIds.includes(pi.id)}
                        onChange={() => togglePi(pi.id)}
                      />
                      <span className="font-mono font-semibold text-slate-900">
                        {pi.piNumber}
                      </span>
                    </span>
                    <span className="font-mono text-slate-600">
                      ${pi.piValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <InputField
          label="Remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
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
            {isLoading ? 'Opening...' : 'Open L/C'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
