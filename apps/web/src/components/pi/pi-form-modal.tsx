'use client';

import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { formatTrimMoney } from '@/lib/utils';
import { usePiForm } from './use-pi-form';

interface PiFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function PiFormModal({ open, onClose }: PiFormModalProps) {
  const form = usePiForm(open, onClose);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void form.submit();
  }

  const companyOptions =
    form.companies.length > 0
      ? form.companies.map((c) => ({ value: c.id, label: c.name }))
      : [{ value: '', label: 'Add a buyer company first' }];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="New Consolidated Proforma Invoice"
      description="Combine one or multiple orders for a buyer into a single L/C-ready Proforma Invoice."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {form.errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {form.errorMessage}
          </div>
        )}

        <SelectField
          label="Buyer Company"
          options={companyOptions}
          value={form.companyId}
          onChange={(e) => form.setCompanyId(e.target.value)}
        />

        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Select Orders to Consolidate</span>
            <span>Selected Total: {formatTrimMoney(form.selectedTotalUsd, 'USD', 2)}</span>
          </div>
          {form.eligibleOrders.length === 0 ? (
            <p className="text-xs text-slate-500">
              No submitted or approved orders available for this buyer.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {form.eligibleOrders.map((order) => (
                <label
                  key={order.id}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.selectedOrderIds.includes(order.id)}
                      onChange={() => form.toggleOrder(order.id)}
                      className="h-3.5 w-3.5 accent-[var(--erp-accent)]"
                    />
                    <span className="font-mono font-semibold">{order.orderNumber}</span>
                  </span>
                  <span className="font-semibold text-slate-700">
                    {formatTrimMoney(order.totalAmountUsd, 'USD', 2)}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Our Beneficiary Bank"
            placeholder="Islami Bank Bangladesh PLC, Uttara Branch"
            value={form.ourBankName}
            onChange={(e) => form.setOurBankName(e.target.value)}
            required
          />
          <InputField
            label="SWIFT Code"
            placeholder="IBBLBDDH"
            value={form.ourBankSwift}
            onChange={(e) => form.setOurBankSwift(e.target.value)}
          />
          <InputField
            label="Account Number"
            value={form.ourBankAccountNo}
            onChange={(e) => form.setOurBankAccountNo(e.target.value)}
          />
          <InputField
            label="Buyer Advising Bank"
            value={form.advisingBank}
            onChange={(e) => form.setAdvisingBank(e.target.value)}
            required
          />
          <InputField
            label="HS Code"
            value={form.hsCode}
            onChange={(e) => form.setHsCode(e.target.value)}
          />
          <InputField
            label="Tolerance (%)"
            type="number"
            min="0"
            max="25"
            step="0.5"
            value={form.tolerancePercent}
            onChange={(e) => form.setTolerancePercent(e.target.value)}
          />
          <InputField
            label="Offer Validity"
            value={form.offerValidity}
            onChange={(e) => form.setOfferValidity(e.target.value)}
            required
          />
          <InputField
            label="Payment Terms"
            value={form.paymentTerms}
            onChange={(e) => form.setPaymentTerms(e.target.value)}
            required
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={form.isLoading}>
            Issue Proforma Invoice
          </Button>
        </div>
      </form>
    </Modal>
  );
}
