import Link from 'next/link';
import type { DashboardPipelineStage } from '@expotrims/shared-types';
import { Card } from '@/components/ui/card';

interface PipelineStepperProps {
  stages: readonly DashboardPipelineStage[];
}

export function PipelineStepper({ stages }: PipelineStepperProps) {
  const total = stages.reduce((sum, s) => sum + s.count, 0);

  return (
    <Card
      title="Order-to-Delivery Pipeline"
      description={`${total} active records across operational stages`}
      action={
        <Link
          href="/orders"
          className="text-xs font-semibold text-[var(--erp-accent)] hover:underline"
        >
          View all orders
        </Link>
      }
      className="lg:col-span-2"
    >
      <div className="relative flex flex-wrap items-center justify-between gap-4 py-3 sm:flex-nowrap">
        <div className="pointer-events-none absolute left-8 right-8 top-9 hidden h-px bg-slate-200 sm:block" />
        {stages.map((stage) => (
          <Link
            key={stage.key}
            href={stage.href}
            className="group relative z-10 flex flex-1 flex-col items-center gap-2 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-slate-200 bg-white text-sm font-bold text-slate-900 tabular-nums shadow-xs transition-all group-hover:border-[var(--erp-accent)] group-hover:bg-[var(--erp-accent-soft)] group-hover:text-[var(--erp-accent)]">
              {stage.count}
            </div>
            <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">
              {stage.label}
            </span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
