import Link from 'next/link';
import type { DashboardLowStockAlert } from '@expotrims/shared-types';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function LowStockAlertsCard({
  alerts,
}: {
  alerts: readonly DashboardLowStockAlert[];
}) {
  return (
    <Card
      title="Raw Material Alerts"
      description="Shade & dye lots at or below reorder threshold"
      action={
        <Link
          href="/raw-materials"
          className="text-xs font-semibold text-[var(--erp-accent)] hover:underline"
        >
          Manage Stock
        </Link>
      }
    >
      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <CheckCircle2 className="h-7 w-7 text-emerald-500" />
          <p className="mt-2 text-xs font-semibold text-slate-800">
            All stock levels healthy
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            No yarn or raw material lots are below reorder level.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {alerts.map((lot) => (
            <li
              key={lot.id}
              className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {lot.rmName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {lot.color} · Lot {lot.dyeLot}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-rose-600 tabular-nums">
                {lot.quantityOnHand} / {lot.reorderLevel} {lot.uom}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
