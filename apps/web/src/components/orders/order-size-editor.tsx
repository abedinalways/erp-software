'use client';

import type { OrderSizeSplit } from '@expotrims/shared-types';
import { X } from 'lucide-react';

const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'] as const;

interface OrderSizeEditorProps {
  splits: readonly OrderSizeSplit[];
  onChange: (nextSplits: OrderSizeSplit[], totalQty: number) => void;
}

export function OrderSizeEditor({ splits, onChange }: OrderSizeEditorProps) {
  function commit(next: OrderSizeSplit[]) {
    const total = next.reduce((sum, entry) => sum + (Number(entry.qty) || 0), 0);
    onChange(next, total);
  }

  function addSize(size: string) {
    if (splits.some((s) => s.size === size)) return;
    commit([...splits, { size, qty: 0 }]);
  }

  function updateQty(size: string, qty: number) {
    commit(splits.map((s) => (s.size === size ? { ...s, qty } : s)));
  }

  function removeSize(size: string) {
    commit(splits.filter((s) => s.size !== size));
  }

  return (
    <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-slate-600">Add sizes:</span>
        {QUICK_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => addSize(size)}
            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 hover:border-[var(--erp-accent)] hover:text-[var(--erp-accent)]"
          >
            +{size}
          </button>
        ))}
      </div>

      {splits.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {splits.map((entry) => (
            <div
              key={entry.size}
              className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
            >
              <span className="font-semibold text-slate-800">{entry.size}</span>
              <input
                type="number"
                min="0"
                step="1"
                value={entry.qty || ''}
                onChange={(e) => updateQty(entry.size, Number(e.target.value) || 0)}
                placeholder="Qty"
                className="w-16 rounded border border-slate-200 px-1.5 py-0.5 text-xs focus:border-[var(--erp-accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeSize(entry.size)}
                className="text-slate-400 hover:text-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
