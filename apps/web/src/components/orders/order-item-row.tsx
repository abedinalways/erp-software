'use client';

import {
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type ItemCatalogueRecord,
  type TrimUom,
} from '@expotrims/shared-types';
import { Trash2 } from 'lucide-react';
import { formatTrimMoney } from '@/lib/utils';
import { OrderSizeEditor } from './order-size-editor';
import type { OrderDraftRow } from './use-order-form';

interface OrderItemRowProps {
  index: number;
  row: OrderDraftRow;
  catalogue: readonly ItemCatalogueRecord[];
  canRemove: boolean;
  onUpdate: (patch: Partial<OrderDraftRow>) => void;
  onPickCatalogue: (catalogueId: string) => void;
  onRemove: () => void;
}

export function OrderItemRow({
  index,
  row,
  catalogue,
  canRemove,
  onUpdate,
  onPickCatalogue,
  onRemove,
}: OrderItemRowProps) {
  const lineTotal = (Number(row.quantity) || 0) * (Number(row.rateUsd) || 0);

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Item #{index + 1}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-900">
            {formatTrimMoney(lineTotal, 'USD', 2)}
          </span>
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <select
          value={row.itemCatalogueId}
          onChange={(e) => onPickCatalogue(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 lg:col-span-2"
        >
          <option value="">Pick from Item Catalogue...</option>
          {catalogue.map((item) => (
            <option key={item.id} value={item.id}>
              {item.code} — {item.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Item Name *"
          value={row.itemName}
          onChange={(e) => onUpdate({ itemName: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs lg:col-span-2"
          required
        />

        <input
          type="text"
          placeholder="Color / Shade"
          value={row.color}
          onChange={(e) => onUpdate({ color: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />

        <input
          type="text"
          placeholder="Measurement (e.g. 10mm)"
          value={row.measurement}
          onChange={(e) => onUpdate({ measurement: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <select
          value={row.uom}
          onChange={(e) => onUpdate({ uom: e.target.value as TrimUom })}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
        >
          {TRIM_UOMS.map((uom) => (
            <option key={uom} value={uom}>
              {TRIM_UOM_LABELS[uom].label} ({TRIM_UOM_LABELS[uom].shortLabel})
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Quantity *"
          value={row.quantity}
          onChange={(e) => onUpdate({ quantity: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          required
        />

        <input
          type="number"
          min="0"
          step="0.0001"
          placeholder="Rate USD (4-dec) *"
          value={row.rateUsd}
          onChange={(e) => onUpdate({ rateUsd: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          required
        />

        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={row.splitBySize}
            onChange={(e) => onUpdate({ splitBySize: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-slate-300 accent-[var(--erp-accent)]"
          />
          <span>Split by size</span>
        </label>
      </div>

      {row.splitBySize && (
        <OrderSizeEditor
          splits={row.sizeBreakdown}
          onChange={(sizeBreakdown, totalQty) =>
            onUpdate({
              sizeBreakdown,
              quantity: totalQty > 0 ? String(totalQty) : row.quantity,
            })
          }
        />
      )}
    </div>
  );
}
