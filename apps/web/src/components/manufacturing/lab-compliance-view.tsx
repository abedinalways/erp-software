'use client';

import { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type {
  LabDipRecord,
  SupplierCertificateRecord,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import {
  useDeleteSupplierCertificateMutation,
  useListLabDipsQuery,
  useListSupplierCertificatesQuery,
  useUpdateLabDipStatusMutation,
} from '@/store/api/manufacturing.api';
import { CertificateModal } from './certificate-modal';
import { LabDipModal } from './lab-dip-modal';

type ActiveTab = 'LAB_DIPS' | 'CERTIFICATES';

const TABS = [
  { value: 'LAB_DIPS' as const, label: 'Lab-Dip Shade Approvals' },
  { value: 'CERTIFICATES' as const, label: 'Supplier OEKO-TEX / FSC Certs' },
];

export function LabComplianceView() {
  const [tab, setTab] = useState<ActiveTab>('LAB_DIPS');
  const [labOpen, setLabOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);

  const { data: labDips = [], isLoading: loadingLabs } =
    useListLabDipsQuery(undefined);
  const { data: certs = [], isLoading: loadingCerts } =
    useListSupplierCertificatesQuery(undefined);
  const [updateLabStatus] = useUpdateLabDipStatusMutation();
  const [deleteCert] = useDeleteSupplierCertificateMutation();

  const labColumns: readonly DataTableColumn<LabDipRecord>[] = [
    {
      key: 'code',
      header: 'Lab-Dip #',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-slate-900">
            {row.labDipCode}
          </p>
          <p className="text-[11px] text-slate-500">{row.shadeOption}</p>
        </div>
      ),
    },
    {
      key: 'factory',
      header: 'Factory / Buyer',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.factoryName}</p>
          <p className="text-[11px] text-slate-500">
            {[row.buyerBrand, row.styleNumber].filter(Boolean).join(' · ') || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'color',
      header: 'Color & Pantone',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-800">{row.colorName}</p>
          <p className="font-mono text-[11px] text-slate-500">
            {row.pantoneRef ?? 'Custom match'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          tone={
            row.status === 'APPROVED'
              ? 'success'
              : row.status === 'REJECTED'
                ? 'danger'
                : 'warning'
          }
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'px-5 py-3.5 text-right',
      render: (row) =>
        row.status !== 'APPROVED' ? (
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() =>
                void updateLabStatus({
                  id: row.id,
                  body: { status: 'APPROVED' },
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              <Check className="h-3.5 w-3.5" />
              Approve
            </button>
            <button
              type="button"
              onClick={() =>
                void updateLabStatus({
                  id: row.id,
                  body: { status: 'REJECTED' },
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400">Approved</span>
        ),
    },
  ];

  const certColumns: readonly DataTableColumn<SupplierCertificateRecord>[] = [
    {
      key: 'supplier',
      header: 'Supplier',
      render: (row) => (
        <span className="text-xs font-bold text-slate-900">
          {row.supplierName}
        </span>
      ),
    },
    {
      key: 'standard',
      header: 'Standard & Cert #',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">
            {row.standard.replace(/_/g, ' ')}
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            #{row.certificateNo}
            {row.issuedBy ? ` · ${row.issuedBy}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'expiry',
      header: 'Expiry Date',
      render: (row) => (
        <span className="text-xs text-slate-700">
          {new Date(row.expiresAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'health',
      header: 'Compliance Status',
      render: (row) => (
        <StatusBadge
          label={
            row.health === 'EXPIRED'
              ? 'Expired'
              : row.health === 'EXPIRING_SOON'
                ? `Expiring in ${row.daysUntilExpiry}d`
                : 'Valid'
          }
          tone={
            row.health === 'VALID'
              ? 'success'
              : row.health === 'EXPIRING_SOON'
                ? 'warning'
                : 'danger'
          }
        />
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <button
          type="button"
          onClick={() => void deleteCert(row.id)}
          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          aria-label="Delete certificate"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Lab-Dip &amp; Supplier Compliance
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            In-house Dyeing Lab shade approvals and supplier OEKO-TEX® / FSC / GRS certificate expiry alerts.
          </p>
        </div>
        {tab === 'LAB_DIPS' ? (
          <Button onClick={() => setLabOpen(true)}>
            <Plus className="h-4 w-4" />
            New Lab-Dip
          </Button>
        ) : (
          <Button onClick={() => setCertOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Certificate
          </Button>
        )}
      </div>

      <TabFilter options={TABS} value={tab} onChange={setTab} />

      {tab === 'LAB_DIPS' ? (
        <DataTable
          columns={labColumns}
          rows={labDips}
          rowKey={(row) => row.id}
          isLoading={loadingLabs}
          emptyTitle="No lab-dip shade cards logged yet"
        />
      ) : (
        <DataTable
          columns={certColumns}
          rows={certs}
          rowKey={(row) => row.id}
          isLoading={loadingCerts}
          emptyTitle="No supplier compliance certificates added yet"
        />
      )}

      <LabDipModal open={labOpen} onClose={() => setLabOpen(false)} />
      <CertificateModal open={certOpen} onClose={() => setCertOpen(false)} />
    </div>
  );
}
