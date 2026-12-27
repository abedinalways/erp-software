'use client';

import {
  ALL_PERMISSIONS,
  SYSTEM_ROLE_PRESETS,
  TRIM_UOMS,
} from '@expotrims/shared-types';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Database,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { cn, formatTrimMoney, summarizeByUom } from '@/lib/utils';
import { useGetSystemHealthQuery } from '@/store/api/health.api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSkin, type ErpSkin } from '@/store/slices/ui.slice';

const SKINS: ReadonlyArray<{ id: ErpSkin; label: string; dot: string }> = [
  { id: 'denim', label: 'Denim', dot: 'bg-blue-700' },
  { id: 'mill', label: 'Mill', dot: 'bg-teal-700' },
  { id: 'swatch', label: 'Swatch', dot: 'bg-violet-700' },
  { id: 'loom', label: 'Loom', dot: 'bg-amber-700' },
];

const ARCHITECTURE_TIERS = [
  {
    name: 'Frontend Web',
    stack: 'Next.js 15 · Redux Toolkit · RTK Query',
    detail: 'In-memory access token + async-mutex silent refresh & normalized cache tags',
    icon: Layers,
  },
  {
    name: 'Core ERP API',
    stack: 'NestJS 11 · Zod · Swagger · Helmet',
    detail: 'Modular API v1 with strict DTO validation, uniform envelopes & global filters',
    icon: ShieldCheck,
  },
  {
    name: 'Database & Cache',
    stack: 'PostgreSQL 16 · Redis 7',
    detail: 'ACID ledgers, session revocation, RBAC cache & BullMQ background jobs',
    icon: Database,
  },
  {
    name: 'Analytics Engine',
    stack: 'Python FastAPI · Pandas · OpenPyXL',
    detail: 'Job costing, AR/AP aging, MIS summaries & bulk Excel import/export',
    icon: BarChart3,
  },
];

const SAMPLE_ORDER_LINES = [
  { quantity: 4971, uom: 'yard' as const },
  { quantity: 4578, uom: 'yard' as const },
];

export default function PhaseZeroHomePage() {
  const dispatch = useAppDispatch();
  const skin = useAppSelector((state) => state.ui.skin);
  const { data: health, isLoading, isFetching, isError, refetch } =
    useGetSystemHealthQuery();

  return (
    <div data-skin={skin} className="min-h-screen bg-[var(--erp-canvas)]">
      <header className="border-b border-[var(--erp-border)] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--erp-accent)] text-sm font-bold text-white shadow-sm">
              ET
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                ExpoTrims Enterprise ERP
              </h1>
              <p className="text-xs text-slate-500">
                Phase 0 Foundation · Monorepo & Security Architecture Ready
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {SKINS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => dispatch(setSkin(option.id))}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  skin === option.id
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                <span className={cn('h-2 w-2 rounded-full', option.dot)} />
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--erp-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--erp-accent)]">
                <Lock className="h-3.5 w-3.5" />
                Enterprise Architecture Initialized
              </span>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                A House of Quality Accessories Solution
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Built with relational Order → Consolidated PI → Master BBLC integrity,
                4-decimal trims pricing, grouped UOM totals, variant-aware stock, and
                server-enforced RBAC across every module.
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium',
                  health?.status === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : isError
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600',
                )}
              >
                {health?.status === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : isError ? (
                  <XCircle className="h-4 w-4 text-amber-600" />
                ) : (
                  <Activity className="h-4 w-4 animate-pulse text-slate-500" />
                )}
                <span>
                  {health?.status === 'ok'
                    ? `Core API Online · v${health.version}`
                    : isLoading
                      ? 'Checking Core API...'
                      : 'Core API Offline (Start NestJS on :4000)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--erp-accent)] hover:underline disabled:opacity-50"
              >
                <RefreshCw
                  className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')}
                />
                Retry RTK Query health check
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.name}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {tier.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--erp-accent)]">
                  {tier.stack}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {tier.detail}
                </p>
              </div>
            );
          })}
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Grouped Trims UOM Summary (Bug Fix)
            </p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {summarizeByUom(SAMPLE_ORDER_LINES)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Supports {TRIM_UOMS.length} units including gross, great gross, cone &amp; roll
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              4-Decimal Unit Rate Precision
            </p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {formatTrimMoney(0.08, 'USD', 4)}{' '}
              <span className="text-sm font-normal text-slate-400">
                / {formatTrimMoney(0.0125, 'USD', 4)}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Explicit currency tracking across USD ({formatTrimMoney(763.92, 'USD')}) &amp; BDT (
              {formatTrimMoney(184745.48, 'BDT')})
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Granular RBAC Coverage
            </p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {ALL_PERMISSIONS.length} permissions · {SYSTEM_ROLE_PRESETS.length} roles
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Includes dedicated Commercial &amp; Production role presets
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
