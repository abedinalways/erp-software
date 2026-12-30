import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  GitBranch,
  Truck,
  type LucideIcon,
} from 'lucide-react';
import type { DashboardKpiSummary } from '@expotrims/shared-types';

interface ActionItem {
  label: string;
  href: string;
  icon: LucideIcon;
  tone: string;
}

export function ActionNeededStrip({ kpis }: { kpis: DashboardKpiSummary }) {
  const actions: ActionItem[] = [];

  if (kpis.pendingApprovalCount > 0) {
    actions.push({
      label: `${kpis.pendingApprovalCount} order(s) waiting approval`,
      href: '/orders',
      icon: ClipboardCheck,
      tone: 'border-amber-200 bg-amber-50/90 text-amber-800 hover:bg-amber-100/70',
    });
  }
  if (kpis.openOrdersCount > 0) {
    actions.push({
      label: 'Route items in Processing',
      href: '/processing',
      icon: GitBranch,
      tone: 'border-emerald-200 bg-emerald-50/90 text-emerald-800 hover:bg-emerald-100/70',
    });
  }
  if (kpis.inTransitDeliveriesCount > 0) {
    actions.push({
      label: `${kpis.inTransitDeliveriesCount} challan(s) in transit`,
      href: '/delivery',
      icon: Truck,
      tone: 'border-blue-200 bg-blue-50/90 text-blue-800 hover:bg-blue-100/70',
    });
  }
  if (kpis.lowStockRmCount > 0) {
    actions.push({
      label: `${kpis.lowStockRmCount} low-stock yarn lot(s)`,
      href: '/raw-materials',
      icon: AlertCircle,
      tone: 'border-rose-200 bg-rose-50/90 text-rose-800 hover:bg-rose-100/70',
    });
  }

  if (actions.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-800">
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        All operational queues are clear — zero pending approvals or stock shortages.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Action Needed
      </span>
      {actions.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${item.tone}`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
            <ArrowRight className="h-3 w-3 opacity-70" />
          </Link>
        );
      })}
    </div>
  );
}
