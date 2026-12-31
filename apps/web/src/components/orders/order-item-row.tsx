'use client';

import { Fragment } from 'react';
import {
  TRIM_UOMS,
  TRIM_UOM_LABELS,
  type TrimUom,
} from '@expotrims/shared-types';
import { Trash2 } from 'lucide-react';
import { formatTrimMoney } from '@/lib/utils';
import { OrderSizeEditor } from './order-size-editor';
import type { OrderDraftRow } from './use-order-form';

interface OrderItemRowProps {
  index: number;
  row: OrderDraftRow;
  canRemove: boolean;
  onUpdate: (patch: Partial<OrderDraftRow>) => void;
  onItemNameChange: (value: string) => void;
  onRemove: () => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--erp-accent)] focus:outline-none';

export function OrderItemRow({
  index,
  row,
  canRemove,
  onUpdate,
  onItemNameChange,
  onRemove,
}: OrderItemRowProps) {
  const lineTotal = (Number(row.quantity) || 0) * (Number(row.rateUsd) || 0);

  return (
    <Fragment>
      {row.showItemRefs && (
        <tr className="bg-slate-50/70">
          <td colSpan={11} className="px-4 py-3">
            <div className="grid gap-3 border-l-2 border-[var(--erp-accent)] pl-4 sm:grid-cols-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700">
                  Style number
                </span>
                <input
                  type="text"
                  placeholder="e.g. ST-2026-88"
                  value={row.styleNumber}
                  onChange={(e) => onUpdate({ styleNumber: e.target.value })}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700">
                  PO number
                </span>
                <input
                  type="text"
                  placeholder="e.g. PO-8841"
                  value={row.poNumber}
                  onChange={(e) => onUpdate({ poNumber: e.target.value })}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700">
                  Job number
                </span>
                <input
                  type="text"
                  placeholder="e.g. 72-26"
                  value={row.jobNumber}
                  onChange={(e) => onUpdate({ jobNumber: e.target.value })}
                  className={INPUT_CLASS}
                />
              </label>
            </div>
          </td>
        </tr>
      )}

      <tr className="hover:bg-slate-50/50">
        <td className="whitespace-nowrap px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="w-4 text-xs font-medium text-slate-500">
              {index + 1}
            </span>
            <input
              type="checkbox"
              checked={row.showItemRefs}
              onChange={(e) => onUpdate({ showItemRefs: e.target.checked })}
              title="Add per-item Style, PO and Job numbers"
              className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[var(--erp-accent)]"
            />
          </div>
        </td>

        <td className="min-w-[210px] px-2 py-2.5">
          <input
            type="text"
            list="expotrims-catalogue-list"
            placeholder="Select or type item..."
            value={row.itemName}
            onChange={(e) => onItemNameChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </td>

        <td className="w-28 px-1.5 py-2.5">
          <input
            type="text"
            placeholder="5806.31"
            value={row.hsCode}
            onChange={(e) => onUpdate({ hsCode: e.target.value })}
            className={`${INPUT_CLASS} font-mono`}
          />
        </td>

        <td className="w-28 px-1.5 py-2.5">
          <input
            type="text"
            placeholder="Color"
            value={row.color}
            onChange={(e) => onUpdate({ color: e.target.value })}
            className={INPUT_CLASS}
          />
        </td>

        <td className="w-32 px-1.5 py-2.5">
          <input
            type="text"
            placeholder="e.g. 10mm"
            value={row.measurement}
            onChange={(e) => onUpdate({ measurement: e.target.value })}
            className={INPUT_CLASS}
          />
        </td>

        <td className="px-2 py-2.5 text-center">
          <input
            type="checkbox"
            checked={row.splitBySize}
            onChange={(e) => onUpdate({ splitBySize: e.target.checked })}
            title="Split quantity by size (S, M, L...)"
            className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[var(--erp-accent)]"
          />
        </td>

        <td className="w-24 px-1.5 py-2.5">
          <select
            value={row.uom}
            onChange={(e) => onUpdate({ uom: e.target.value as TrimUom })}
            className={INPUT_CLASS}
          >
            {TRIM_UOMS.map((uom) => (
              <option key={uom} value={uom}>
                {TRIM_UOM_LABELS[uom].shortLabel}
              </option>
            ))}
          </select>
        </td>

        <td className="w-28 px-1.5 py-2.5">
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0"
            value={row.quantity}
            onChange={(e) => onUpdate({ quantity: e.target.value })}
            className={`${INPUT_CLASS} text-right font-mono`}
          />
        </td>

        <td className="w-28 px-1.5 py-2.5">
          <input
            type="number"
            min="0"
            step="0.0001"
            placeholder="0.0000"
            value={row.rateUsd}
            onChange={(e) => onUpdate({ rateUsd: e.target.value })}
            className={`${INPUT_CLASS} text-right font-mono`}
          />
        </td>

        <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs font-semibold text-slate-900">
          {formatTrimMoney(lineTotal, 'USD', 2)}
        </td>

        <td className="px-2 py-2.5 text-center">
          <button
            type="button"
            disabled={!canRemove}
            onClick={onRemove}
            aria-label="Remove item row"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </td>
      </tr>

      {row.splitBySize && (
        <tr className="bg-emerald-50/40">
          <td colSpan={11} className="px-4 py-3">
            <div className="border-l-2 border-[var(--erp-accent)] pl-4">
              <OrderSizeEditor
                splits={row.sizeBreakdown}
                onChange={(sizeBreakdown, totalQty) =>
                  onUpdate({
                    sizeBreakdown,
                    quantity: totalQty > 0 ? String(totalQty) : row.quantity,
                  })
                }
              />
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  );
}
