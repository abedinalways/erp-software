import Link from 'next/link';
import type {
  DashboardProductionSlice,
  ProductionStatus,
} from '@expotrims/shared-types';
import { Card } from '@/components/ui/card';

const SLICE_COLORS: Record<ProductionStatus, string> = {
  IN_PRODUCTION: '#2563eb',
  QUEUED: '#94a3b8',
  PARTIAL_COMPLETED: '#8b5cf6',
  ON_HOLD: '#f59e0b',
  MATERIAL_SHORTAGE: '#ef4444',
  COMPLETED: '#10b981',
  CANCELLED: '#cbd5e1',
};

export function ProductionDonut({
  slices,
}: {
  slices: readonly DashboardProductionSlice[];
}) {
  const totalOpen = slices.reduce((sum, s) => sum + s.count, 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <Card
      title="Production Jobs"
      description="Live shop-floor breakdown"
      action={
        <Link
          href="/production"
          className="text-xs font-semibold text-[var(--erp-accent)] hover:underline"
        >
          Open PPC
        </Link>
      }
    >
      <div className="flex items-center gap-6">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 100 100" className="-rotate-90">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="11"
            />
            {totalOpen > 0 &&
              slices.map((slice) => {
                if (slice.count <= 0) return null;
                const ratio = slice.count / totalOpen;
                const dash = ratio * circumference;
                const offset = -accumulated * circumference;
                accumulated += ratio;
                return (
                  <circle
                    key={slice.status}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={SLICE_COLORS[slice.status]}
                    strokeWidth="11"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-slate-900 tabular-nums">
              {totalOpen}
            </span>
            <span className="text-[10px] font-medium text-slate-400">open</span>
          </div>
        </div>

        <ul className="flex-1 space-y-1.5 text-xs">
          {slices.map((slice) => (
            <li key={slice.status} className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: SLICE_COLORS[slice.status] }}
                />
                {slice.label}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {slice.count}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
