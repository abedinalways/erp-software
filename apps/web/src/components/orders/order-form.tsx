'use client';

import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatTrimMoney, summarizeByUom } from '@/lib/utils';
import { OrderHeaderFields } from './order-header-fields';
import { OrderItemRow } from './order-item-row';
import { useOrderForm } from './use-order-form';

export function OrderForm() {
  const {
    companies,
    buyingHouses,
    catalogue,
    header,
    setHeader,
    rows,
    updateRow,
    handleItemNameChange,
    addRow,
    removeRow,
    grandTotalUsd,
    submitOrder,
    isLoading,
    errorMessage,
  } = useOrderForm();

  const uomSummary = summarizeByUom(
    rows
      .filter((r) => Number(r.quantity) > 0)
      .map((r) => ({ quantity: Number(r.quantity) || 0, uom: r.uom })),
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Orders
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          New Order
        </h1>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      <OrderHeaderFields
        companies={companies}
        buyingHouses={buyingHouses}
        header={header}
        onChange={setHeader}
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">Items</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            One row per item. Tick the box before an item to add its style, PO and job numbers. Tick Sizes to split its quantity by size (S, M, L...).
          </p>
        </div>

        <datalist id="expotrims-catalogue-list">
          {catalogue.map((item) => (
            <option key={item.id} value={item.name} />
          ))}
        </datalist>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50/90 text-[11px] font-semibold text-slate-600">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-2 py-2.5">Item</th>
                <th className="px-1.5 py-2.5">HS code</th>
                <th className="px-1.5 py-2.5">Color</th>
                <th className="px-1.5 py-2.5">Measurement</th>
                <th className="px-2 py-2.5 text-center">Sizes</th>
                <th className="px-1.5 py-2.5">Unit</th>
                <th className="px-1.5 py-2.5 text-right">Quantity</th>
                <th className="px-1.5 py-2.5 text-right">Rate (USD)</th>
                <th className="px-3 py-2.5 text-right">Line total</th>
                <th className="w-10 px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.map((row, index) => (
                <OrderItemRow
                  key={row.key}
                  index={index}
                  row={row}
                  canRemove={rows.length > 1}
                  onUpdate={(patch) => updateRow(row.key, patch)}
                  onItemNameChange={(val) => handleItemNameChange(row.key, val)}
                  onRemove={() => removeRow(row.key)}
                />
              ))}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50/80">
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-3 text-right text-xs font-semibold text-slate-600"
                >
                  Total
                </td>
                <td
                  colSpan={2}
                  className="px-2 py-3 text-xs font-semibold text-slate-800"
                >
                  {uomSummary || '0'}
                </td>
                <td className="px-3 py-3 text-right font-mono text-sm font-bold text-slate-900">
                  {formatTrimMoney(grandTotalUsd, 'USD', 2)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="secondary" onClick={addRow}>
            <Plus className="h-4 w-4" />
            Add row
          </Button>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              isLoading={isLoading}
              onClick={() => void submitOrder(false)}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              isLoading={isLoading}
              onClick={() => void submitOrder(true)}
            >
              Submit for Approval
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
