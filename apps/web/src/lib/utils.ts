import {
  CURRENCY_META,
  TRIM_UOM_LABELS,
  type Currency,
  type TrimUom,
} from '@expotrims/shared-types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats USD/BDT amounts with explicit decimal precision.
 * Preserves 4-decimal trims unit pricing (e.g., $0.0800, $0.0125) on screen.
 */
export function formatTrimMoney(
  amount: number | string,
  currency: Currency,
  precision?: 2 | 4,
): string {
  const numeric = typeof amount === 'string' ? Number(amount) : amount;
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const meta = CURRENCY_META[currency];
  const digits = precision ?? (currency === 'USD' ? 2 : 2);

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(safeValue);

  return `${meta.symbol}${formatted}`;
}

/**
 * Aggregates quantities strictly grouped by TrimUom.
 * Eliminates the legacy bug where mixed UOM lines (e.g., yard + kg) were summed as "pcs".
 */
export function summarizeByUom(
  items: ReadonlyArray<{ quantity: number; uom: TrimUom }>,
): string {
  if (items.length === 0) return '0';

  const totals = new Map<TrimUom, number>();
  for (const item of items) {
    const qty = Number.isFinite(item.quantity) ? item.quantity : 0;
    totals.set(item.uom, (totals.get(item.uom) ?? 0) + qty);
  }

  return Array.from(totals.entries())
    .map(([uom, total]) => {
      const formatted = new Intl.NumberFormat('en-US', {
        maximumFractionDigits: 2,
      }).format(total);
      return `${formatted} ${TRIM_UOM_LABELS[uom].shortLabel}`;
    })
    .join(' · ');
}
