'use client';

import Link from 'next/link';
import { ShieldCheck, UserCog } from 'lucide-react';
import { AppHeader } from '@/components/layout/app-header';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetSystemHealthQuery } from '@/store/api/health.api';
import { useAppSelector } from '@/store/hooks';

export function WorkspaceHome() {
  const user = useAppSelector((state) => state.auth.user);
  const { data: health } = useGetSystemHealthQuery();

  return (
    <div className="min-h-screen bg-[var(--erp-canvas)]">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Welcome back, {user?.fullName ?? 'Team Member'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your session is protected by rotating HttpOnly tokens and role-based access control.
            </p>
          </div>
          <StatusBadge
            label={health?.status === 'ok' ? 'Core API Online' : 'API Connecting'}
            tone={health?.status === 'ok' ? 'success' : 'warning'}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card
            title="Access & Permissions"
            description="Resolved from your assigned role preset and custom grants."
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

          <Card
            title="Account Security"
            description="Manage your profile, update your password, or review active devices."
          >
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--erp-accent)] hover:underline"
            >
              <UserCog className="h-4 w-4" />
              Open Account &amp; Security Settings
            </Link>
          </Card>
        </div>
      </main>
    </div>
  );
}
