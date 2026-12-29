'use client';

import {
  TRIM_UOM_LABELS,
  type SalesOrderDetailRecord,
} from '@expotrims/shared-types';
import { Card } from '@/components/ui/card';
import { formatTrimMoney } from '@/lib/utils';

export function OrderItemsTable({ order }: { order: SalesOrderDetailRecord }) {
  return (
    <Card title="Order Line Items">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Item</th>
              <th className="px-3 py-2.5">Color / Spec</th>
              <th className="px-3 py-2.5">Quantity</th>
              <th className="px-3 py-2.5">Rate (USD)</th>
              <th className="px-3 py-2.5 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-3 py-2.5 font-medium text-slate-900">
                  {item.itemName}
                  {item.sizeBreakdown && item.sizeBreakdown.length > 0 && (
                    <p className="mt-0.5 text-xs font-normal text-slate-500">
                      Sizes:{' '}
                      {item.sizeBreakdown
                        .map((s) => `${s.size}:${s.qty}`)
                        .join(', ')}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2.5 text-xs text-slate-600">
                  {[item.color, item.measurement].filter(Boolean).join(' · ') || '—'}
                </td>
                <td className="px-3 py-2.5 text-xs font-medium text-slate-800">
                  {item.quantity}{' '}
                  {TRIM_UOM_LABELS[item.uom]?.shortLabel ?? item.uom}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs text-slate-700">
                  {formatTrimMoney(item.rateUsd, 'USD', 4)}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                  {formatTrimMoney(item.lineTotalUsd, 'USD', 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
