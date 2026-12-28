'use client';

import Link from 'next/link';
import { Boxes, Layers, Settings, ShieldCheck, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetSystemHealthQuery } from '@/store/api/health.api';
import { useAppSelector } from '@/store/hooks';

const QUICK_LINKS = [
  {
    href: '/item-catalogue',
    title: 'Item Catalogue',
    detail: 'Manage garment trims, default UOMs, and specs',
    icon: Layers,
  },
  {
    href: '/rm-catalogue',
    title: 'Raw Materials',
    detail: 'Configure yarns, counts, reorder levels, and lot tracking',
    icon: Boxes,
  },
  {
    href: '/employees',
    title: 'Employees & RBAC',
    detail: 'Add staff accounts and assign granular permissions',
    icon: Users,
  },
  {
    href: '/settings',
    title: 'Organization Settings',
    detail: 'Update letterhead addresses, prefixes, and currency',
    icon: Settings,
  },
];

export function WorkspaceHome() {
  const user = useAppSelector((state) => state.auth.user);
  const { data: health } = useGetSystemHealthQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back, {user?.fullName ?? 'Team Member'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Press <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-semibold">Ctrl K</kbd> anytime to jump directly to any ERP module.
          </p>
        </div>
        <StatusBadge
          label={health?.status === 'ok' ? 'Core API Online' : 'API Connecting'}
          tone={health?.status === 'ok' ? 'success' : 'warning'}
        />
      </div>

      <Card
        title="Active Access Profile"
        description="Your assigned role preset and resolved permission count."
      >
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[var(--erp-accent-soft)] p-2.5 text-[var(--erp-accent)]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {user?.rolePreset.replace('_', ' ')}
            </p>
            <p className="text-xs text-slate-500">
              {user?.permissions.length ?? 0} active permissions granted
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-[var(--erp-accent)]"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900 group-hover:text-[var(--erp-accent)]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {item.detail}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
