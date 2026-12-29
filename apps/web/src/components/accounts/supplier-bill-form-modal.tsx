'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import {
  useCreateSupplierBillMutation,
  useListUnbilledGrnsQuery,
} from '@/store/api/accounts.api';
import { useGetSuppliersQuery } from '@/store/api/suppliers.api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SupplierBillFormModal({ open, onClose }: Props) {
  const [createBill, { isLoading }] = useCreateSupplierBillMutation();
  const { data: suppliers } = useGetSuppliersQuery({ page: 1, limit: 100 });

  const [supplierId, setSupplierId] = useState('');
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [selectedGrnIds, setSelectedGrnIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: unbilledGrns = [] } = useListUnbilledGrnsQuery(
    supplierId || undefined,
    { skip: !supplierId },
  );

  function toggleGrn(id: string) {
    setSelectedGrnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  const selectedTotal = unbilledGrns
    .filter((g) => selectedGrnIds.includes(g.id))
    .reduce((sum, g) => sum + g.receivedAmount, 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!supplierId || selectedGrnIds.length === 0) {
      setError('Select a supplier and at least one unbilled GRN.');
      return;
    }
    try {
      await createBill({
        supplierId,
        supplierInvoiceNo: supplierInvoiceNo.trim() || undefined,
        dueDate: dueDate || undefined,
        goodsReceiptIds: selectedGrnIds,
        notes: notes.trim() || undefined,
      }).unwrap();
      setSelectedGrnIds([]);
      setSupplierInvoiceNo('');
      setNotes('');
      onClose();
    } catch {
      setError('Unable to create supplier bill. Ensure all GRNs share the same currency.');
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Supplier Bill from GRN">
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          label="Supplier"
          value={supplierId}
          onChange={(e) => {
            setSupplierId(e.target.value);
            setSelectedGrnIds([]);
          }}
          options={[
            { value: '', label: 'Select supplier' },
            ...(suppliers?.items ?? []).map((s) => ({
              value: s.id,
              label: s.name,
            })),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <InputField
            label="Supplier Invoice #"
            placeholder="Vendor bill reference"
            value={supplierInvoiceNo}
            onChange={(e) => setSupplierInvoiceNo(e.target.value)}
          />
          <InputField
            label="Payment Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        {supplierId && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Unbilled Goods Receipts (GRNs)</span>
              <span className="font-mono text-blue-700">
                Total: {selectedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            {unbilledGrns.length === 0 ? (
              <p className="text-xs text-slate-500">
                No unbilled GRNs pending for this supplier.
              </p>
            ) : (
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {unbilledGrns.map((grn) => (
                  <label
                    key={grn.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-2xs"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedGrnIds.includes(grn.id)}
                        onChange={() => toggleGrn(grn.id)}
                      />
                      <span className="font-mono font-semibold text-slate-900">
                        {grn.grnNumber}
                      </span>
                      <span className="text-slate-400">({grn.poNumber})</span>
                    </span>
                    <span className="font-mono text-slate-700">
                      {grn.currency}{' '}
                      {grn.receivedAmount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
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
            {isLoading ? 'Creating...' : 'Create Supplier Bill'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
