import { Check } from 'lucide-react';
import type { OrderStatus } from '@expotrims/shared-types';

const MILESTONES: { key: OrderStatus; label: string }[] = [
  { key: 'DRAFT', label: 'Draft' },
  { key: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'IN_PROGRESS', label: 'Processing & Production' },
  { key: 'COMPLETED', label: 'Delivered & Completed' },
];

export function OrderMilestoneStepper({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED' || status === 'REJECTED') {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-xs font-semibold text-rose-700">
        This sales order was marked {status.toLowerCase()}.
      </div>
    );
  }

  const activeIndex = MILESTONES.findIndex((m) => m.key === status);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
      <div className="grid grid-cols-5 gap-2">
        {MILESTONES.map((step, index) => {
          const done = index < activeIndex || status === 'COMPLETED';
          const current = index === activeIndex && status !== 'COMPLETED';

          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  done
                    ? 'bg-[var(--erp-accent)] text-white'
                    : current
                      ? 'border-2 border-[var(--erp-accent)] bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]'
                      : 'border border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </div>
              <span
                className={`mt-1.5 text-[11px] font-semibold ${
                  done || current ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
