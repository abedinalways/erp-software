'use client';

import { useState } from 'react';
import { CheckSquare, Factory, PackageMinus } from 'lucide-react';
import type { ProductionOrderRecord } from '@expotrims/shared-types';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetProductionOrdersQuery } from '@/store/api/production.api';
import { ConsumeRmModal } from './consume-rm-modal';
import { QcOutputModal } from './qc-output-modal';

export function ShopFloorView() {
  const [qcJob, setQcJob] = useState<ProductionOrderRecord | null>(null);
  const [rmJob, setRmJob] = useState<ProductionOrderRecord | null>(null);

  const { data, isLoading } = useGetProductionOrdersQuery({
    page: 1,
    limit: 50,
  });

  const activeJobs = (data?.items ?? []).filter(
    (job) => job.status !== 'COMPLETED' && job.status !== 'CANCELLED',
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0c2418] px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1e7e4e]">
            <Factory className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Savar Factory — Shop-Floor Mode
            </h1>
            <p className="text-xs text-emerald-200/80">
              Touch-optimized tablet workspace for loom, braiding, tipping &amp; QC supervisors.
            </p>
          </div>
        </div>
        <span className="rounded-xl bg-white/10 px-4 py-2 font-mono text-sm font-bold">
          {activeJobs.length} Active Jobs
        </span>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : activeJobs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No active jobs on the factory floor right now. Route approved orders from Processing.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {activeJobs.map((job) => {
            const pct =
              job.targetQty > 0
                ? Math.min(100, Math.round((job.goodQty / job.targetQty) * 100))
                : 0;
            return (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-extrabold text-slate-900">
                        {job.jobNumber}
                      </p>
                      <p className="text-base font-bold text-slate-800">
                        {job.itemName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {job.department}
                        {job.machineName ? ` · ${job.machineName}` : ''}
                        {job.color ? ` · ${job.color}` : ''}
                      </p>
                    </div>
                    <StatusBadge
                      label={job.status.replace(/_/g, ' ')}
                      tone="warning"
                    />
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between font-mono text-xs font-bold text-slate-700">
                      <span>
                        Good: {job.goodQty.toLocaleString()} /{' '}
                        {job.targetQty.toLocaleString()} {job.uom}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#1e7e4e]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {job.rejectedQty > 0 && (
                      <p className="text-xs font-semibold text-rose-600">
                        Wasted / Rejected: {job.rejectedQty} {job.uom}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRmJob(job)}
                    className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-800 hover:bg-slate-100"
                  >
                    <PackageMinus className="h-4 w-4" />
                    Issue Yarn
                  </button>
                  <button
                    type="button"
                    onClick={() => setQcJob(job)}
                    className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1e7e4e] px-4 text-sm font-bold text-white hover:bg-[#16653e]"
                  >
                    <CheckSquare className="h-4 w-4" />
                    Log QC
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <QcOutputModal job={qcJob} onClose={() => setQcJob(null)} />
      <ConsumeRmModal job={rmJob} onClose={() => setRmJob(null)} />
    </div>
  );
}
