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
    catalogue,
    header,
    setHeader,
    rows,
    updateRow,
    pickCatalogueItem,
    addRow,
    removeRow,
    grandTotalUsd,
    submitOrder,
    isLoading,
    errorMessage,
  } = useOrderForm();

  const uomSummary = summarizeByUom(
    rows.map((r) => ({ quantity: Number(r.quantity) || 0, uom: r.uom })),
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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          New Sales Order
        </h1>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      <OrderHeaderFields
        companies={companies}
        header={header}
        onChange={setHeader}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Order Items</h2>
          <Button type="button" variant="secondary" onClick={addRow}>
            <Plus className="h-4 w-4" />
            Add Row
          </Button>
        </div>

        {rows.map((row, index) => (
          <OrderItemRow
            key={row.key}
            index={index}
            row={row}
            catalogue={catalogue}
            canRemove={rows.length > 1}
            onUpdate={(patch) => updateRow(row.key, patch)}
            onPickCatalogue={(id) => pickCatalogueItem(row.key, id)}
            onRemove={() => removeRow(row.key)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
        <div>
          <p className="text-xs text-slate-500">Grouped Quantity: {uomSummary}</p>
          <p className="text-lg font-semibold text-slate-900">
            Total: {formatTrimMoney(grandTotalUsd, 'USD', 2)}
          </p>
        </div>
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
  );
}
